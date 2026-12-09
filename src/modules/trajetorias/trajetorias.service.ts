import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SalvarTrajetoriaDto } from './dto/salvar-trajetoria.dto';
import { TrajetoriaJogada } from './entities/trajetoria-jogada.entity';

const LIMITE_HISTORICO = 200;

@Injectable()
export class TrajetoriasService {
  constructor(
    @InjectRepository(TrajetoriaJogada)
    private readonly repositorio: Repository<TrajetoriaJogada>,
  ) {}

  listar(playerId: number): Promise<TrajetoriaJogada[]> {
    return this.repositorio.find({
      where: { playerId },
      order: { dataJogada: 'DESC' },
      take: LIMITE_HISTORICO,
    });
  }

  salvar(
    playerId: number,
    dto: SalvarTrajetoriaDto,
  ): Promise<TrajetoriaJogada> {
    const jogada = this.repositorio.create({
      playerId,
      dataJogada: new Date(dto.dataJogada),
      lateralidade: dto.lateralidade,
      metricas: dto.metricas,
      trajetoria: dto.trajetoria,
      observacoes: dto.observacoes ?? null,
    });
    return this.repositorio.save(jogada);
  }

  async remover(playerId: number, id: number): Promise<void> {
    const resultado = await this.repositorio.delete({ id, playerId });
    if (!resultado.affected) {
      throw new NotFoundException('Jogada não encontrada.');
    }
  }
}
