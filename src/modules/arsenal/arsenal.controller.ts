import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Usuario } from '../auth/decorators/usuario.decorator';
import { ArsenalService } from './arsenal.service';
import { CatalogoBolasService } from './catalogo-bolas.service';
import { BuscarCatalogoQueryDto } from './dto/catalogo-bola.dto';
import { SalvarBolaDto } from './dto/salvar-bola.dto';

@Controller('arsenal')
export class ArsenalController {
  constructor(
    private readonly arsenalService: ArsenalService,
    private readonly catalogoBolasService: CatalogoBolasService,
  ) {}

  @Get()
  listarBolas(@Usuario('idJogador') playerId: number) {
    return this.arsenalService.listarBolas(playerId);
  }

  @Get('catalogo')
  buscarCatalogo(@Query() query: BuscarCatalogoQueryDto) {
    return this.catalogoBolasService.buscarBolas(query);
  }

  @Get('catalogo/marcas')
  listarMarcasCatalogo(@Query('search') search?: string) {
    return this.catalogoBolasService.listarMarcas(search);
  }

  @Get('catalogo/:ballId')
  obterBolaCatalogo(
    @Param('ballId') ballId: string,
    @Query('weight') weight?: string,
  ) {
    return this.catalogoBolasService.obterBola(ballId, weight);
  }

  @Post()
  criarBola(
    @Usuario('idJogador') playerId: number,
    @Body() dto: SalvarBolaDto,
  ) {
    return this.arsenalService.criarBola(playerId, dto);
  }

  @Put(':id')
  atualizarBola(
    @Usuario('idJogador') playerId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SalvarBolaDto,
  ) {
    return this.arsenalService.atualizarBola(playerId, id, dto);
  }

  @Delete(':id')
  removerBola(
    @Usuario('idJogador') playerId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.arsenalService.removerBola(playerId, id);
  }
}
