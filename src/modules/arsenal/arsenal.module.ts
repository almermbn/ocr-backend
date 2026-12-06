import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArsenalController } from './arsenal.controller';
import { ArsenalService } from './arsenal.service';
import { CatalogoBolasService } from './catalogo-bolas.service';
import { Bola } from './entities/bola.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Bola])],
  controllers: [ArsenalController],
  providers: [ArsenalService, CatalogoBolasService],
})
export class ArsenalModule {}
