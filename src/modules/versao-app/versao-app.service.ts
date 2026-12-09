import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PlataformaVersaoDto, VersaoAppDto } from './dto/versao-app.dto';

@Injectable()
export class VersaoAppService {
  constructor(private readonly configService: ConfigService) {}

  obterVersaoMinima(): VersaoAppDto {
    return {
      android: this.montarPlataforma('ANDROID'),
      ios: this.montarPlataforma('IOS'),
    };
  }

  private montarPlataforma(plataforma: 'ANDROID' | 'IOS'): PlataformaVersaoDto {
    return {
      versaoMinima: this.lerVariavel(`APP_VERSAO_MINIMA_${plataforma}`),
      urlAtualizacao: this.lerVariavel(`APP_URL_ATUALIZACAO_${plataforma}`),
    };
  }

  private lerVariavel(chave: string): string | null {
    const valor = this.configService.get<string>(chave)?.trim();
    return valor ? valor : null;
  }
}
