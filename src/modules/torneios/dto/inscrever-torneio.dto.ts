import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
} from 'class-validator';
import { CategoriaInscricaoEnum, DivisaoEnum } from 'src/enums/app-enums';

export class InscreverTorneioDto {
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(4)
  @IsInt({ each: true })
  idsJogadores?: number[];

  @IsOptional()
  @IsEnum(CategoriaInscricaoEnum)
  categoria?: CategoriaInscricaoEnum;

  @IsOptional()
  @IsEnum(DivisaoEnum)
  divisao?: DivisaoEnum;
}
