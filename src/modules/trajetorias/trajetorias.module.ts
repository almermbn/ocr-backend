import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrajetoriaJogada } from './entities/trajetoria-jogada.entity';
import { TrajetoriasController } from './trajetorias.controller';
import { TrajetoriasService } from './trajetorias.service';

@Module({
  imports: [TypeOrmModule.forFeature([TrajetoriaJogada])],
  controllers: [TrajetoriasController],
  providers: [TrajetoriasService],
})
export class TrajetoriasModule {}
