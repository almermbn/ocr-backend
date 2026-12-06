import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CamisasController } from './camisas.controller';
import { CamisasService } from './camisas.service';
import { CamisaModelo } from './entities/camisa-modelo.entity';
import { CamisaVoto } from './entities/camisa-voto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CamisaModelo, CamisaVoto])],
  controllers: [CamisasController],
  providers: [CamisasService],
})
export class CamisasModule {}
