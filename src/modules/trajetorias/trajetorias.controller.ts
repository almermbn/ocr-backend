import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { SalvarTrajetoriaDto } from './dto/salvar-trajetoria.dto';
import { TrajetoriasService } from './trajetorias.service';

@Controller('trajetorias')
export class TrajetoriasController {
  constructor(private readonly trajetoriasService: TrajetoriasService) {}

  @Get()
  listar(@Usuario('idJogador') playerId: number) {
    return this.trajetoriasService.listar(playerId);
  }

  @Post()
  salvar(
    @Usuario('idJogador') playerId: number,
    @Body() dto: SalvarTrajetoriaDto,
  ) {
    return this.trajetoriasService.salvar(playerId, dto);
  }

  @Delete(':id')
  remover(
    @Usuario('idJogador') playerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.trajetoriasService.remover(playerId, id);
  }
}
