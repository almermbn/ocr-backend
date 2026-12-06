import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Jogadores } from '../jogadores/entities/jogadores.entity';
import { PartidaJogador } from '../partidas/entities/partida-jogador.entity';
import { EstatisticasController } from './estatisticas.controller';
import { EstatisticasService } from './estatisticas.service';

@Module({
  imports: [TypeOrmModule.forFeature([PartidaJogador, Jogadores])],
  controllers: [EstatisticasController],
  providers: [EstatisticasService],
})
export class EstatisticasModule {}
