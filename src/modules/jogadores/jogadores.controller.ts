import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { AtualizarJogadorDto } from './dto/atualizar-jogador.dto';
import { CriarJogadorDto } from './dto/criar-jogador.dto';
import { JogadoresService } from './jogadores.service';

@Controller('jogadores')
export class JogadoresController {
  constructor(private readonly jogadoresService: JogadoresService) {}

  @Get()
  listarJogadores() {
    return this.jogadoresService.listarJogadores();
  }

  @Get('me')
  meusDados(@Usuario('idJogador') idJogador: number) {
    return this.jogadoresService.obterMeusDados(idJogador);
  }

  @Post()
  criarJogador(
    @Usuario('idJogador') idSolicitante: number,
    @Body() dto: CriarJogadorDto,
  ) {
    return this.jogadoresService.criarJogador(idSolicitante, dto);
  }

  @Put(':id')
  atualizarJogador(
    @Usuario('idJogador') idSolicitante: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AtualizarJogadorDto,
  ) {
    return this.jogadoresService.atualizarJogador(idSolicitante, id, dto);
  }

  @Delete(':id')
  removerJogador(
    @Usuario('idJogador') idSolicitante: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.jogadoresService.removerJogador(idSolicitante, id);
  }
}
