import {
  BadGatewayException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  BuscarCatalogoQueryDto,
  CatalogoBolaDto,
  LightningBowlBall,
  LightningBowlBrand,
  LightningBowlPage,
  MarcaCatalogoDto,
  PaginaCatalogoDto,
} from './dto/catalogo-bola.dto';

const URL_PADRAO = 'https://balls.lightningbowl.de/api';

@Injectable()
export class CatalogoBolasService {
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl = this.configService
      .get<string>('LIGHTNING_BOWL_API_URL', URL_PADRAO)
      .replace(/\/+$/, '');
  }

  async buscarBolas(query: BuscarCatalogoQueryDto): Promise<PaginaCatalogoDto> {
    const params = new URLSearchParams();

    if (query.weight) params.set('weight', query.weight);
    if (query.search?.trim()) params.set('search', query.search.trim());
    if (query.brand) params.set('brand', query.brand);
    if (query.coreType) params.set('coreType', query.coreType);
    if (query.coverstockType)
      params.set('coverstockType', query.coverstockType);
    if (query.available) params.set('available', query.available);
    if (query.sort) params.set('sort', query.sort);
    params.set('page', query.page ?? '0');
    params.set('size', query.size ?? '20');

    const pagina = await this.requisitar<LightningBowlPage<LightningBowlBall>>(
      `/balls?${params.toString()}`,
    );

    return {
      content: pagina.content.map((bola) => this.mapearBola(bola)),
      page: pagina.page,
    };
  }

  async obterBola(ballId: string, weight?: string): Promise<CatalogoBolaDto> {
    const params = new URLSearchParams();
    if (weight) params.set('weight', weight);
    const sufixo = params.size ? `?${params.toString()}` : '';

    const variantes = await this.requisitar<LightningBowlBall[]>(
      `/balls/${encodeURIComponent(ballId)}${sufixo}`,
    );

    if (!variantes.length) {
      throw new NotFoundException('Bola não encontrada no catálogo.');
    }

    return this.mapearBola(variantes[0]);
  }

  async listarMarcas(search?: string): Promise<MarcaCatalogoDto[]> {
    const params = new URLSearchParams();
    if (search?.trim()) params.set('search', search.trim());
    const sufixo = params.size ? `?${params.toString()}` : '';

    const marcas = await this.requisitar<LightningBowlBrand[]>(
      `/brands${sufixo}`,
    );

    return marcas.map((marca) => ({
      id: marca.id,
      name: marca.brand_name,
      logoUrl: marca.logo,
    }));
  }

  private async requisitar<T>(caminho: string): Promise<T> {
    let resposta: Response;

    try {
      resposta = await fetch(`${this.baseUrl}${caminho}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new BadGatewayException(
        'Não foi possível consultar o catálogo de bolas.',
      );
    }

    if (resposta.status === 404) {
      throw new NotFoundException('Bola não encontrada no catálogo.');
    }

    if (!resposta.ok) {
      throw new BadGatewayException(
        `Catálogo de bolas respondeu com status ${resposta.status}.`,
      );
    }

    return (await resposta.json()) as T;
  }

  private mapearBola(bola: LightningBowlBall): CatalogoBolaDto {
    return {
      key: bola.key,
      catalogBallId: bola.ball_id,
      name: bola.ball_name,
      brand: bola.brand_name ?? '',
      weightLbs: Number(bola.core_weight),
      coreName: bola.core_name,
      coreType: bola.core_type,
      coreRg: bola.core_rg,
      coreDiff: bola.core_diff,
      coreIntDiff: bola.core_int_diff,
      coverstockName: bola.coverstock_name,
      coverstockType: bola.coverstock_type,
      factoryFinish: bola.factory_finish,
      availability: bola.availability,
      releaseDate: bola.release_date,
      imageUrl: bola.ball_image,
      coreImageUrl: bola.core_image,
      thumbnailUrl: bola.thumbnail_image,
    };
  }
}
