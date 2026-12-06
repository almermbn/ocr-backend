export interface LightningBowlBall {
  key: string;
  ball_id: string;
  ball_name: string;
  core_weight: string;
  brand_id: string | null;
  brand_name: string | null;
  core_id: string | null;
  core_name: string | null;
  core_type: string | null;
  core_rg: number | null;
  core_diff: number | null;
  core_int_diff: number | null;
  coverstock_id: string | null;
  coverstock_name: string | null;
  coverstock_type: string | null;
  factory_finish: string | null;
  availability: string | null;
  us_int: string | null;
  release_date: string | null;
  ball_image: string | null;
  core_image: string | null;
  thumbnail_image: string | null;
  last_update: string | null;
  first_seen_at: string;
  removed_at?: string | null;
}

export interface LightningBowlPage<T> {
  content: T[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export interface LightningBowlBrand {
  id: string;
  brand_name: string;
  logo: string | null;
}

export class CatalogoBolaDto {
  key: string;
  catalogBallId: string;
  name: string;
  brand: string;
  weightLbs: number;
  coreName: string | null;
  coreType: string | null;
  coreRg: number | null;
  coreDiff: number | null;
  coreIntDiff: number | null;
  coverstockName: string | null;
  coverstockType: string | null;
  factoryFinish: string | null;
  availability: string | null;
  releaseDate: string | null;
  imageUrl: string | null;
  coreImageUrl: string | null;
  thumbnailUrl: string | null;
}

export class PaginaCatalogoDto {
  content: CatalogoBolaDto[];
  page: {
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
  };
}

export class MarcaCatalogoDto {
  id: string;
  name: string;
  logoUrl: string | null;
}

export class BuscarCatalogoQueryDto {
  weight?: string;
  search?: string;
  brand?: string;
  coreType?: string;
  coverstockType?: string;
  available?: string;
  sort?: string;
  page?: string;
  size?: string;
}
