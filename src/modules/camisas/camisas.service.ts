import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CamisaModelo } from './entities/camisa-modelo.entity';
import { CamisaVoto } from './entities/camisa-voto.entity';

export interface ResultadoVotoDto {
  shirtId: number;
  votes: number;
}

@Injectable()
export class CamisasService {
  constructor(
    @InjectRepository(CamisaModelo)
    private readonly modeloRepository: Repository<CamisaModelo>,
    @InjectRepository(CamisaVoto)
    private readonly votoRepository: Repository<CamisaVoto>,
  ) {}

  async listarModelos(): Promise<CamisaModelo[]> {
    return this.modeloRepository.find({ order: { id: 'ASC' } });
  }

  async registrarVoto(
    playerId: number,
    shirtId: number,
  ): Promise<ResultadoVotoDto[]> {
    const modelo = await this.modeloRepository.findOne({
      where: { id: shirtId },
    });
    if (!modelo) {
      throw new NotFoundException('Modelo de camisa não encontrado.');
    }

    await this.votoRepository.delete({ idJogador: playerId });
    await this.votoRepository.save(
      this.votoRepository.create({
        idCamisa: shirtId,
        idJogador: playerId,
      }),
    );

    return this.apurarResultados();
  }

  private async apurarResultados(): Promise<ResultadoVotoDto[]> {
    const modelos = await this.modeloRepository.find({ order: { id: 'ASC' } });
    const votos = await this.votoRepository.find();

    return modelos.map((modelo) => ({
      shirtId: modelo.id,
      votes: votos.filter((voto) => voto.idCamisa === modelo.id).length,
    }));
  }
}
