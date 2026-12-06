import { IsDateString, IsEnum, IsNumber, IsString, Min } from 'class-validator';
import { TipoTorneioEnum } from 'src/enums/app-enums';

export class CriarTorneioDto {
  @IsString()
  nome: string;

  @IsDateString()
  dataInicio: string;

  @IsDateString()
  dataFim: string;

  @IsNumber()
  @Min(0)
  precoInscricao: number;

  @IsDateString()
  dataLimiteInscricao: string;

  @IsNumber()
  idModalidadeTorneio: number;

  @IsEnum(TipoTorneioEnum)
  tipo: TipoTorneioEnum;
}
