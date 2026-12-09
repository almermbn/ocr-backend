import { Module } from '@nestjs/common';
import { VersaoAppController } from './versao-app.controller';
import { VersaoAppService } from './versao-app.service';

@Module({
  controllers: [VersaoAppController],
  providers: [VersaoAppService],
})
export class VersaoAppModule {}
