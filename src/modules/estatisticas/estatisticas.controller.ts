import { Controller, Get, Query } from '@nestjs/common';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { EstatisticasService } from './estatisticas.service';

@Controller('stats')
export class EstatisticasController {
  constructor(private readonly estatisticasService: EstatisticasService) {}

  @Get()
  obterEstatisticas(
    @Usuario('idJogador') idUsuario: number,
    @Query('jogador') jogador?: string,
  ) {
    const playerId = jogador ? Number(jogador) : idUsuario;
    return this.estatisticasService.obterEstatisticas(playerId);
  }

  @Get('progressao')
  obterProgressao(
    @Usuario('idJogador') idUsuario: number,
    @Query('jogador') jogador?: string,
    @Query('ano') ano?: string,
  ) {
    const playerId = jogador ? Number(jogador) : idUsuario;
    const anoNumero = ano ? Number(ano) : undefined;
    return this.estatisticasService.obterProgressao(playerId, anoNumero);
  }
}
