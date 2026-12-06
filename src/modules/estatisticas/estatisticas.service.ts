import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TipoTorneioEnum } from 'src/enums/app-enums';
import { Repository } from 'typeorm';
import { Jogadores } from '../jogadores/entities/jogadores.entity';
import { PartidaJogador } from '../partidas/entities/partida-jogador.entity';
import {
  EstatisticasResumoDto,
  EstatisticasTorneioDto,
  EstatisticasTotaisDto,
  ProgressaoDto,
  ProgressaoMesDto,
} from './dto/estatisticas.dto';

interface AcumuladorTorneio {
  tournamentId: number;
  tournamentName: string;
  tipo: TipoTorneioEnum;
  valores: number[];
}

@Injectable()
export class EstatisticasService {
  constructor(
    @InjectRepository(PartidaJogador)
    private readonly partidaJogadorRepository: Repository<PartidaJogador>,
    @InjectRepository(Jogadores)
    private readonly jogadoresRepository: Repository<Jogadores>,
  ) {}

  async obterEstatisticas(playerId: number): Promise<EstatisticasTotaisDto> {
    const jogador = await this.jogadoresRepository.findOne({
      where: { idJogador: playerId },
    });

    const participacoes = await this.partidaJogadorRepository.find({
      where: { idJogador: playerId },
      relations: {
        scores: true,
        partida: { torneio: true },
      },
    });

    const porTorneio = new Map<number, AcumuladorTorneio>();
    const valoresOficial: number[] = [];
    const valoresPrivado: number[] = [];

    for (const participacao of participacoes) {
      const torneio = participacao.partida?.torneio;
      const valores = (participacao.scores ?? []).map((score) => score.valor);

      if (!torneio) {
        continue;
      }

      const tipo =
        torneio.tipo === TipoTorneioEnum.PRIVADO
          ? TipoTorneioEnum.PRIVADO
          : TipoTorneioEnum.OFICIAL;

      if (tipo === TipoTorneioEnum.PRIVADO) {
        valoresPrivado.push(...valores);
      } else {
        valoresOficial.push(...valores);
      }

      const acumulador = porTorneio.get(torneio.idTorneio) ?? {
        tournamentId: torneio.idTorneio,
        tournamentName: torneio.nome,
        tipo,
        valores: [],
      };
      acumulador.valores.push(...valores);
      porTorneio.set(torneio.idTorneio, acumulador);
    }

    const tournaments: EstatisticasTorneioDto[] = Array.from(
      porTorneio.values(),
    ).map((item) => ({
      tournamentId: item.tournamentId,
      tournamentName: item.tournamentName,
      tipo: item.tipo,
      ...this.resumir(item.valores),
    }));

    return {
      playerId,
      playerName: jogador?.nome ?? '',
      oficial: this.resumir(valoresOficial),
      privado: this.resumir(valoresPrivado),
      tournaments,
    };
  }

  async obterProgressao(
    playerId: number,
    ano?: number,
  ): Promise<ProgressaoDto> {
    const participacoes = await this.partidaJogadorRepository.find({
      where: { idJogador: playerId },
      relations: {
        scores: true,
        partida: { torneio: true },
      },
    });

    const anosDisponiveis = new Set<number>();
    const valoresOficial = new Map<string, number[]>();
    const valoresPrivado = new Map<string, number[]>();

    for (const participacao of participacoes) {
      const torneio = participacao.partida?.torneio;
      if (!torneio?.dataInicio) {
        continue;
      }

      const data = new Date(torneio.dataInicio);
      const anoParticipacao = data.getFullYear();
      const mes = data.getMonth() + 1;
      anosDisponiveis.add(anoParticipacao);

      const valores = (participacao.scores ?? []).map((score) => score.valor);
      const chave = `${anoParticipacao}-${mes}`;
      const mapa =
        torneio.tipo === TipoTorneioEnum.PRIVADO
          ? valoresPrivado
          : valoresOficial;
      const acumulado = mapa.get(chave) ?? [];
      acumulado.push(...valores);
      mapa.set(chave, acumulado);
    }

    const anosOrdenados = [...anosDisponiveis].sort((a, b) => b - a);
    const anoSelecionado = ano ?? anosOrdenados[0] ?? new Date().getFullYear();

    const meses: ProgressaoMesDto[] = Array.from(
      { length: 12 },
      (_, indice) => {
        const mes = indice + 1;
        const chave = `${anoSelecionado}-${mes}`;
        return {
          mes,
          oficial: this.resumir(valoresOficial.get(chave) ?? []),
          privado: this.resumir(valoresPrivado.get(chave) ?? []),
        };
      },
    );

    return {
      ano: anoSelecionado,
      anosDisponiveis: anosOrdenados,
      meses,
    };
  }

  private resumir(valores: number[]): EstatisticasResumoDto {
    const gamesPlayed = valores.length;
    const totalPins = valores.reduce((soma, valor) => soma + valor, 0);
    const average = gamesPlayed > 0 ? totalPins / gamesPlayed : 0;
    const highGame = gamesPlayed > 0 ? Math.max(...valores) : 0;

    return { gamesPlayed, totalPins, average, highGame };
  }
}
