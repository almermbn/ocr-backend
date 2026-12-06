import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import {
  CategoriaInscricaoEnum,
  DivisaoEnum,
  PerfilEnum,
  TipoTorneioEnum,
} from 'src/enums/app-enums';
import { OcrPlayerResultDto } from 'src/ocr/dto/ocr-read-response.dto';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { UsuarioPayload } from '../auth/dto/usuario-payload.dto';
import { Jogadores } from '../jogadores/entities/jogadores.entity';
import { ParticipantesTorneio } from '../participantes-torneio/entities/participantes-torneio.entity';
import { PartidaJogadorScore } from '../partidas/entities/partida-jogador-score.entity';
import { PartidaJogador } from '../partidas/entities/partida-jogador.entity';
import { Partidas } from '../partidas/entities/partidas.entity';
import { AtualizarScorePayload } from '../types';
import { CriarTorneioDto } from './dto/criar-torneio.dto';
import { ModalidadeTorneio } from './entities/modalidade-torneio.entity';
import { Torneio } from './entities/torneio.entity';

@Injectable()
export class TorneiosService {
  constructor(
    @InjectRepository(Torneio)
    private torneioRepository: Repository<Torneio>,
    private readonly dataSource: DataSource,
  ) {}

  async criarTorneio(
    dto: CriarTorneioDto,
    idSolicitante: number,
  ): Promise<Torneio[]> {
    const usuario = await this.carregarUsuario(idSolicitante);

    if (
      dto.tipo === TipoTorneioEnum.OFICIAL &&
      !this.ehAdministrador(usuario)
    ) {
      throw new ForbiddenException(
        'Apenas administradores podem criar torneios oficiais.',
      );
    }

    const novoTorneio = this.torneioRepository.create(dto);
    novoTorneio.modalidade = {
      idModalidadeTorneio: dto.idModalidadeTorneio,
    } as ModalidadeTorneio;
    novoTorneio.tipo = dto.tipo;
    novoTorneio.idCriador = idSolicitante;
    await this.torneioRepository.save(novoTorneio);
    return await this.buscarTorneios(idSolicitante);
  }

  async buscarTorneios(idSolicitante: number): Promise<Torneio[]> {
    const torneios = await this.torneioRepository.find({
      where: { finalizado: false },
      relations: {
        participantes: { jogador: true },
        modalidade: true,
      },
    });

    const usuario = await this.carregarUsuario(idSolicitante);
    if (this.ehAdministrador(usuario)) {
      return torneios;
    }

    return torneios.filter((torneio) => {
      if (torneio.tipo === TipoTorneioEnum.OFICIAL) return true;
      if (torneio.idCriador === idSolicitante) return true;
      return (torneio.participantes ?? []).some(
        (participante) => participante.jogador?.idJogador === idSolicitante,
      );
    });
  }

  private async carregarUsuario(idJogador: number): Promise<Jogadores | null> {
    return this.dataSource.getRepository(Jogadores).findOne({
      where: { idJogador },
      relations: { perfil: true },
    });
  }

  private ehAdministrador(usuario: Jogadores | null): boolean {
    return usuario?.perfil?.nome === PerfilEnum.ADMIN;
  }

  private async garantirPermissaoGestao(
    torneio: Torneio,
    idSolicitante: number,
  ): Promise<void> {
    const usuario = await this.carregarUsuario(idSolicitante);
    if (this.ehAdministrador(usuario)) return;

    if (
      torneio.tipo === TipoTorneioEnum.PRIVADO &&
      torneio.idCriador === idSolicitante
    ) {
      return;
    }

    throw new ForbiddenException(
      'Você não tem permissão para gerenciar este torneio.',
    );
  }

  async lancarPartida(
    idTorneio: number,
    numeroRodada: number,
    payload: OcrPlayerResultDto[],
    idSolicitante: number,
  ): Promise<void> {
    const torneio = await this.torneioRepository.findOne({
      where: { idTorneio },
    });

    if (!torneio) {
      throw new NotFoundException('Torneio não encontrado.');
    }

    await this.garantirPermissaoGestao(torneio, idSolicitante);

    if (!payload.length) {
      throw new BadRequestException(
        'Nenhum jogador foi informado para a partida.',
      );
    }

    await this.dataSource.transaction(async (manager) => {
      await this.validarJogadoresInscritos(manager, idTorneio, payload);

      let novaPartida: Partidas | null = null;

      for (const player of payload) {
        if (!player.scores?.length) {
          throw new BadRequestException(
            `Nenhum placar foi informado para o jogador ${player.playerName}.`,
          );
        }

        const numerosNoEnvio = new Set<number>();
        for (const score of player.scores) {
          if (
            score.game < 1 ||
            score.game > 6 ||
            score.value < 0 ||
            score.value > 300
          ) {
            throw new BadRequestException(
              `O jogador ${player.playerName} possui um score inválido.`,
            );
          }
          if (numerosNoEnvio.has(score.game)) {
            throw new BadRequestException(
              `O jogador ${player.playerName} tem a linha ${score.game} repetida no envio.`,
            );
          }
          numerosNoEnvio.add(score.game);
        }

        let partidaJogador = await manager
          .getRepository(PartidaJogador)
          .createQueryBuilder('pj')
          .innerJoin('pj.partida', 'partida')
          .leftJoinAndSelect('pj.scores', 'scores')
          .where('partida.id_torneio = :idTorneio', { idTorneio })
          .andWhere('pj.numero_rodada = :numeroRodada', { numeroRodada })
          .andWhere('pj.id_jogador = :idJogador', {
            idJogador: player.playerId,
          })
          .getOne();

        if (!partidaJogador) {
          if (!novaPartida) {
            novaPartida = await manager.save(
              Partidas,
              manager.create(Partidas, {
                torneio: { idTorneio },
                dataPartida: new Date(),
              }),
            );
          }
          partidaJogador = await manager.save(
            PartidaJogador,
            manager.create(PartidaJogador, {
              idPartida: novaPartida.idPartida,
              idJogador: player.playerId,
              numeroRodada,
              total: 0,
            }),
          );
          partidaJogador.scores = [];
        }

        const destino = partidaJogador;

        const jogosExistentes = new Set(
          (destino.scores ?? []).map((s) => s.numeroJogo),
        );
        const jaLancados = player.scores
          .map((score) => score.game)
          .filter((game) => jogosExistentes.has(game));

        if (jaLancados.length) {
          throw new BadRequestException(
            `O jogador ${player.playerName} já possui a(s) linha(s) ${jaLancados.join(', ')} lançada(s) na rodada ${numeroRodada}.`,
          );
        }

        const novosScores = player.scores.map((score) =>
          manager.create(PartidaJogadorScore, {
            idPartidaJogador: destino.idPartidaJogador,
            numeroJogo: score.game,
            valor: score.value,
          }),
        );
        await manager.save(PartidaJogadorScore, novosScores);

        const todosScores = await manager.find(PartidaJogadorScore, {
          where: { idPartidaJogador: destino.idPartidaJogador },
        });
        const total = todosScores.reduce((soma, s) => soma + s.valor, 0);
        await manager.update(
          PartidaJogador,
          { idPartidaJogador: destino.idPartidaJogador },
          { total },
        );
      }
    });
  }

  async atualizarLinha(
    idTorneio: number,
    score: AtualizarScorePayload,
    idSolicitante: number,
  ): Promise<void> {
    const torneio = await this.torneioRepository.findOne({
      where: { idTorneio },
    });

    if (!torneio) {
      throw new NotFoundException('Torneio não encontrado.');
    }

    await this.garantirPermissaoGestao(torneio, idSolicitante);

    await this.dataSource.transaction(async (manager) => {
      const partidaJogador = await manager.findOne(PartidaJogador, {
        where: { idPartidaJogador: score.idPartidaJogador },
      });

      if (!partidaJogador) {
        throw new NotFoundException('Partida do jogador não encontrada.');
      }

      const partidaScore = await manager.findOne(PartidaJogadorScore, {
        where: { idScore: score.idScore },
      });

      if (!partidaScore) {
        throw new NotFoundException('Score da partida não encontrado.');
      }

      partidaScore.valor = score.valor;
      await manager.save(PartidaJogadorScore, partidaScore);

      // Atualizar o total da partida do jogador
      const scores = await manager.find(PartidaJogadorScore, {
        where: { idPartidaJogador: score.idPartidaJogador },
      });

      const totalAtualizado = scores.reduce(
        (acumulado, s) => acumulado + s.valor,
        0,
      );

      partidaJogador.total = totalAtualizado;
      await manager.save(PartidaJogador, partidaJogador);
    });
  }

  private async validarJogadoresInscritos(
    manager: EntityManager,
    idTorneio: number,
    payload: OcrPlayerResultDto[],
  ): Promise<void> {
    const inscritos = await manager
      .getRepository(ParticipantesTorneio)
      .createQueryBuilder('pt')
      .innerJoin('pt.jogador', 'jogador')
      .where('pt.id_torneio = :idTorneio', { idTorneio })
      .select('jogador.id_jogador', 'idJogador')
      .getRawMany<{ idJogador: number }>();

    const idsInscritos = new Set(
      inscritos.map((item) => Number(item.idJogador)),
    );

    const naoInscritos = payload
      .filter((player) => !idsInscritos.has(player.playerId))
      .map((player) => player.playerName);

    if (naoInscritos.length) {
      throw new BadRequestException(
        `Os seguintes jogadores não estão inscritos no torneio: ${naoInscritos.join(', ')}.`,
      );
    }
  }

  async removerSorteio(id: number, idSolicitante: number): Promise<void> {
    const torneio = await this.torneioRepository.findOne({
      where: { idTorneio: id },
    });

    if (!torneio) {
      throw new NotFoundException('Torneio não encontrado.');
    }

    await this.garantirPermissaoGestao(torneio, idSolicitante);

    await this.dataSource.transaction(async (manager) => {
      await manager
        .createQueryBuilder()
        .delete()
        .from(ParticipantesTorneio)
        .where('id_torneio = :id', { id })
        .execute();

      await manager.remove(Torneio, torneio);
    });
  }

  async finalizarTorneio(id: number, idSolicitante: number): Promise<void> {
    const torneio = await this.torneioRepository.findOne({
      where: { idTorneio: id },
    });

    if (!torneio) {
      throw new NotFoundException('Torneio não encontrado.');
    }

    await this.garantirPermissaoGestao(torneio, idSolicitante);

    torneio.finalizado = true;
    await this.torneioRepository.save(torneio);
  }

  async inscreverJogador(
    idTorneio: number,
    jogador: UsuarioPayload,
    idsJogadores?: number[],
    categoria?: CategoriaInscricaoEnum,
    divisao?: DivisaoEnum,
  ): Promise<void> {
    const torneio = await this.torneioRepository.findOne({
      where: { idTorneio },
      relations: { modalidade: true },
    });

    if (!torneio || !jogador) {
      throw new NotFoundException('Torneio ou jogador não encontrado.');
    }

    await this.garantirPermissaoGestao(torneio, jogador.idJogador);

    const categoriasValidas: CategoriaInscricaoEnum[] = [
      CategoriaInscricaoEnum.MASCULINO,
      CategoriaInscricaoEnum.FEMININO,
    ];
    if (!categoria || !categoriasValidas.includes(categoria)) {
      throw new BadRequestException(
        'Selecione a categoria da inscrição (masculino ou feminino).',
      );
    }

    const divisoesValidas: DivisaoEnum[] = [
      DivisaoEnum.PRIMEIRA,
      DivisaoEnum.SEGUNDA,
      DivisaoEnum.TERCEIRA,
    ];
    if (!divisao || !divisoesValidas.includes(divisao)) {
      throw new BadRequestException(
        'Selecione a divisão da inscrição (primeira, segunda ou terceira).',
      );
    }

    // Quantidade esperada de jogadores por modalidade
    const jogadoresPorModalidade: Record<string, number> = {
      INDIVIDUAL: 1,
      DUPLAS: 2,
      TERCETOS: 3,
      EQUIPES: 4,
    };

    const modalidade = torneio.modalidade?.modalidade?.toUpperCase() ?? '';
    const quantidadeEsperada = jogadoresPorModalidade[modalidade] ?? 1;

    // Se não vier lista (fluxo individual), usa o próprio usuário logado
    const jogadores =
      idsJogadores && idsJogadores.length > 0
        ? idsJogadores
        : [jogador.idJogador];

    if (jogadores.length !== quantidadeEsperada) {
      throw new BadRequestException(
        `A modalidade ${torneio.modalidade?.modalidade ?? 'INDIVIDUAL'} exige exatamente ${quantidadeEsperada} jogador(es).`,
      );
    }

    const idsUnicos = new Set(jogadores);
    if (idsUnicos.size !== jogadores.length) {
      throw new BadRequestException(
        'Não é possível inscrever o mesmo jogador mais de uma vez.',
      );
    }

    // Verificar se algum jogador já está inscrito
    const jaInscritos = await this.dataSource.manager.find(
      ParticipantesTorneio,
      {
        where: jogadores.map((idJogador) => ({
          torneio: { idTorneio },
          jogador: { idJogador },
        })),
        relations: { jogador: true },
      },
    );

    if (jaInscritos.length > 0) {
      const nomes = jaInscritos
        .map((participante) => participante.jogador?.nome)
        .filter(Boolean)
        .join(', ');
      throw new BadRequestException(
        `Jogador(es) já inscrito(s) no torneio: ${nomes}.`,
      );
    }

    // Inscrever todos os jogadores em uma transação
    const idGrupoInscricao = randomUUID();
    await this.dataSource.transaction(async (manager) => {
      const participantes = jogadores.map((idJogador) =>
        manager.create(ParticipantesTorneio, {
          torneio: { idTorneio },
          jogador: { idJogador },
          idGrupoInscricao,
          categoria,
          divisao,
        }),
      );
      await manager.save(ParticipantesTorneio, participantes);
    });
  }
}
