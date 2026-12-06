import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { OcrPlayerResultDto } from 'src/ocr/dto/ocr-read-response.dto';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { UsuarioPayload } from '../auth/dto/usuario-payload.dto';
import { AtualizarScorePayload } from '../types';
import { CriarTorneioDto } from './dto/criar-torneio.dto';
import { InscreverTorneioDto } from './dto/inscrever-torneio.dto';
import { TorneiosService } from './torneios.service';

@Controller('torneios')
export class TorneiosController {
  constructor(private readonly torneiosService: TorneiosService) {}

  @Post()
  async criarTorneio(
    @Body() torneio: CriarTorneioDto,
    @Usuario('idJogador') idJogador: number,
  ) {
    return await this.torneiosService.criarTorneio(torneio, idJogador);
  }

  @Get()
  async buscarTorneios(@Usuario('idJogador') idJogador: number) {
    return await this.torneiosService.buscarTorneios(idJogador);
  }

  @Post('lancar-partida/:idTorneio/:numeroRodada')
  async lancarPartida(
    @Param('idTorneio') idTorneio: number,
    @Param('numeroRodada') numeroRodada: number,
    @Body() _partida: OcrPlayerResultDto[],
    @Usuario('idJogador') idJogador: number,
  ) {
    return await this.torneiosService.lancarPartida(
      idTorneio,
      numeroRodada,
      _partida,
      idJogador,
    );
  }

  @Put('atualizar-linha/:idTorneio')
  async atualizarLinha(
    @Param('idTorneio') idTorneio: number,
    @Body() score: AtualizarScorePayload,
    @Usuario('idJogador') idJogador: number,
  ) {
    return await this.torneiosService.atualizarLinha(
      idTorneio,
      score,
      idJogador,
    );
  }

  @Delete(':id')
  async removerSorteio(
    @Param('id') id: number,
    @Usuario('idJogador') idJogador: number,
  ) {
    return await this.torneiosService.removerSorteio(id, idJogador);
  }

  @Patch('finalizar/:id')
  async finalizarTorneio(
    @Param('id') id: number,
    @Usuario('idJogador') idJogador: number,
  ) {
    return await this.torneiosService.finalizarTorneio(id, idJogador);
  }

  @Post('inscricao/:idTorneio')
  async inscreverJogador(
    @Param('idTorneio') idTorneio: number,
    @Usuario() jogador: UsuarioPayload,
    @Body() dto?: InscreverTorneioDto,
  ) {
    return await this.torneiosService.inscreverJogador(
      idTorneio,
      jogador,
      dto?.idsJogadores,
      dto?.categoria,
      dto?.divisao,
    );
  }
}
