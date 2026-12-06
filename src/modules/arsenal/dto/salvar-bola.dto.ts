export class SalvarBolaDto {
  id?: number;
  playerId?: number;
  brand: string;
  model: string;
  weightLbs: number;
  catalogBallId?: string | null;
  coreName?: string | null;
  coreType?: string | null;
  coreRg?: number | null;
  coreDiff?: number | null;
  coreIntDiff?: number | null;
  coverstockName?: string | null;
  coverstockType?: string | null;
  factoryFinish?: string | null;
  releaseDate?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  pinToPap?: number;
  psaToPap?: number;
  pinToCog?: number;
  medioLateral?: number;
  medioFrontal?: number;
  anelarLateral?: number;
  anelarFrontal?: number;
  notes?: string | null;
}
