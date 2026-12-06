import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SalvarBolaDto } from './dto/salvar-bola.dto';
import { Bola } from './entities/bola.entity';

@Injectable()
export class ArsenalService {
  constructor(
    @InjectRepository(Bola)
    private readonly bolaRepository: Repository<Bola>,
  ) {}

  async listarBolas(playerId: number): Promise<Bola[]> {
    return this.bolaRepository.find({
      where: { playerId },
      order: { id: 'ASC' },
    });
  }

  async criarBola(playerId: number, dto: SalvarBolaDto): Promise<Bola> {
    const bola = this.bolaRepository.create({
      playerId,
      ...this.montarCampos(dto),
    });
    return this.bolaRepository.save(bola);
  }

  async atualizarBola(
    playerId: number,
    id: number,
    dto: SalvarBolaDto,
  ): Promise<Bola> {
    const bola = await this.bolaRepository.findOne({ where: { id, playerId } });
    if (!bola) {
      throw new NotFoundException('Bola não encontrada.');
    }

    Object.assign(bola, this.montarCampos(dto));

    return this.bolaRepository.save(bola);
  }

  async removerBola(playerId: number, id: number): Promise<void> {
    const resultado = await this.bolaRepository.delete({ id, playerId });
    if (!resultado.affected) {
      throw new NotFoundException('Bola não encontrada.');
    }
  }

  private montarCampos(dto: SalvarBolaDto): Omit<Bola, 'id' | 'playerId'> {
    return {
      brand: dto.brand,
      model: dto.model,
      weightLbs: dto.weightLbs,
      catalogBallId: dto.catalogBallId ?? null,
      coreName: dto.coreName ?? null,
      coreType: dto.coreType ?? null,
      coreRg: dto.coreRg ?? null,
      coreDiff: dto.coreDiff ?? null,
      coreIntDiff: dto.coreIntDiff ?? null,
      coverstockName: dto.coverstockName ?? null,
      coverstockType: dto.coverstockType ?? null,
      factoryFinish: dto.factoryFinish ?? null,
      releaseDate: dto.releaseDate ?? null,
      imageUrl: dto.imageUrl ?? null,
      thumbnailUrl: dto.thumbnailUrl ?? null,
      pinToPap: dto.pinToPap ?? 0,
      psaToPap: dto.psaToPap ?? 0,
      pinToCog: dto.pinToCog ?? 0,
      medioLateral: dto.medioLateral ?? 0,
      medioFrontal: dto.medioFrontal ?? 0,
      anelarLateral: dto.anelarLateral ?? 0,
      anelarFrontal: dto.anelarFrontal ?? 0,
      notes: dto.notes ?? null,
    };
  }
}
