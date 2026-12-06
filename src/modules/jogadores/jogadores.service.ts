import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MaoJogoEnum, PerfilEnum, PerfilIdEnum } from 'src/enums/app-enums';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { AtualizarJogadorDto } from './dto/atualizar-jogador.dto';
import { CriarJogadorDto } from './dto/criar-jogador.dto';
import { Jogadores } from './entities/jogadores.entity';
import { Perfil } from './entities/perfil.entity';

type JogadorSemSenha = Omit<Jogadores, 'senha'>;

@Injectable()
export class JogadoresService {
  constructor(
    @InjectRepository(Jogadores)
    private readonly jogadoresRepository: Repository<Jogadores>,
  ) {}

  async listarJogadores(): Promise<JogadorSemSenha[]> {
    const jogadores = await this.jogadoresRepository.find({
      relations: { perfil: true },
      order: { idJogador: 'ASC' },
    });
    return jogadores.map((jogador) => this.semSenha(jogador));
  }

  async obterMeusDados(idJogador: number): Promise<JogadorSemSenha> {
    const jogador = await this.jogadoresRepository.findOne({
      where: { idJogador },
      relations: { perfil: true },
    });
    if (!jogador) {
      throw new NotFoundException('Jogador não encontrado.');
    }
    return this.semSenha(jogador);
  }

  async criarJogador(
    idSolicitante: number,
    dto: CriarJogadorDto,
  ): Promise<JogadorSemSenha> {
    await this.garantirAdmin(idSolicitante);

    const existente = await this.jogadoresRepository.findOne({
      where: { login: dto.login },
    });
    if (existente) {
      throw new ConflictException('Login já cadastrado');
    }

    const senhaHash = await bcrypt.hash(dto.senha, 10);
    const jogador = this.jogadoresRepository.create({
      nome: dto.nome,
      login: dto.login,
      senha: senhaHash,
      maoJogo: dto.maoJogo ?? MaoJogoEnum.UMA_MAO,
      perfil: { idPerfil: dto.idPerfil ?? PerfilIdEnum.USER } as Perfil,
    });
    const salvo = await this.jogadoresRepository.save(jogador);

    return this.obterMeusDados(salvo.idJogador);
  }

  async atualizarJogador(
    idSolicitante: number,
    idJogador: number,
    dto: AtualizarJogadorDto,
  ): Promise<JogadorSemSenha> {
    const solicitante = await this.jogadoresRepository.findOne({
      where: { idJogador: idSolicitante },
      relations: { perfil: true },
    });
    const ehAdmin = solicitante?.perfil?.nome === PerfilEnum.ADMIN;

    if (!ehAdmin && idSolicitante !== idJogador) {
      throw new ForbiddenException(
        'Você só pode alterar os seus próprios dados.',
      );
    }

    const jogador = await this.jogadoresRepository.findOne({
      where: { idJogador },
      relations: { perfil: true },
    });
    if (!jogador) {
      throw new NotFoundException('Jogador não encontrado.');
    }

    if (dto.login !== undefined && dto.login !== jogador.login) {
      const existente = await this.jogadoresRepository.findOne({
        where: { login: dto.login },
      });
      if (existente) {
        throw new ConflictException('Login já cadastrado');
      }
      jogador.login = dto.login;
    }

    if (dto.nome !== undefined) {
      jogador.nome = dto.nome;
    }
    if (dto.senha) {
      jogador.senha = await bcrypt.hash(dto.senha, 10);
    }
    if (ehAdmin && dto.idPerfil !== undefined) {
      jogador.perfil = { idPerfil: dto.idPerfil } as Perfil;
    }

    if (dto.maoJogo !== undefined) jogador.maoJogo = dto.maoJogo;
    if (dto.pinToPap !== undefined) jogador.pinToPap = dto.pinToPap;
    if (dto.psaToPap !== undefined) jogador.psaToPap = dto.psaToPap;
    if (dto.sentido !== undefined) jogador.sentido = dto.sentido;
    if (dto.spanMedio !== undefined) jogador.spanMedio = dto.spanMedio;
    if (dto.spanAnelar !== undefined) jogador.spanAnelar = dto.spanAnelar;
    if (dto.pitchPolegarVertical !== undefined)
      jogador.pitchPolegarVertical = dto.pitchPolegarVertical;
    if (dto.pitchPolegarLateral !== undefined)
      jogador.pitchPolegarLateral = dto.pitchPolegarLateral;
    if (dto.bridge !== undefined) jogador.bridge = dto.bridge;

    const salvo = await this.jogadoresRepository.save(jogador);
    return this.obterMeusDados(salvo.idJogador);
  }

  async removerJogador(
    idSolicitante: number,
    idJogador: number,
  ): Promise<void> {
    await this.garantirAdmin(idSolicitante);

    if (idSolicitante === idJogador) {
      throw new BadRequestException(
        'Não é possível remover o próprio usuário.',
      );
    }

    const resultado = await this.jogadoresRepository.delete({ idJogador });
    if (!resultado.affected) {
      throw new NotFoundException('Jogador não encontrado.');
    }
  }

  private async garantirAdmin(idJogador: number): Promise<void> {
    const jogador = await this.jogadoresRepository.findOne({
      where: { idJogador },
      relations: { perfil: true },
    });
    if (jogador?.perfil?.nome !== PerfilEnum.ADMIN) {
      throw new ForbiddenException(
        'Apenas administradores podem executar esta ação.',
      );
    }
  }

  private semSenha(jogador: Jogadores): JogadorSemSenha {
    return {
      idJogador: jogador.idJogador,
      nome: jogador.nome,
      login: jogador.login,
      perfil: jogador.perfil,
      maoJogo: jogador.maoJogo,
      pinToPap: jogador.pinToPap,
      psaToPap: jogador.psaToPap,
      sentido: jogador.sentido,
      spanMedio: jogador.spanMedio,
      spanAnelar: jogador.spanAnelar,
      pitchPolegarVertical: jogador.pitchPolegarVertical,
      pitchPolegarLateral: jogador.pitchPolegarLateral,
      bridge: jogador.bridge,
    };
  }
}
