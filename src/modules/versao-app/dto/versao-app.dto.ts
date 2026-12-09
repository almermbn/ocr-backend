export class PlataformaVersaoDto {
  versaoMinima: string | null;
  urlAtualizacao: string | null;
}

export class VersaoAppDto {
  android: PlataformaVersaoDto;
  ios: PlataformaVersaoDto;
}
