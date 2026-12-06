import { Body, Controller, Get, Post } from '@nestjs/common';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { CamisasService } from './camisas.service';
import { VotarCamisaDto } from './dto/votar-camisa.dto';

@Controller('shirts')
export class CamisasController {
  constructor(private readonly camisasService: CamisasService) {}

  @Get()
  listarModelos() {
    return this.camisasService.listarModelos();
  }

  @Post('vote')
  registrarVoto(
    @Usuario('idJogador') playerId: number,
    @Body() dto: VotarCamisaDto,
  ) {
    return this.camisasService.registrarVoto(playerId, dto.shirtId);
  }
}
