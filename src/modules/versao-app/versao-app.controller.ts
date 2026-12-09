import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators/public.decorator';
import { VersaoAppService } from './versao-app.service';

@Controller('app')
export class VersaoAppController {
  constructor(private readonly versaoAppService: VersaoAppService) {}

  @Public()
  @Get('versao')
  obterVersaoMinima() {
    return this.versaoAppService.obterVersaoMinima();
  }
}
