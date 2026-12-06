import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('arsenal_bolas')
export class Bola {
  @PrimaryGeneratedColumn({ name: 'id_bola', type: 'integer' })
  id: number;

  @Column({ name: 'id_jogador', type: 'integer' })
  playerId: number;

  @Column({ name: 'marca', type: 'varchar' })
  brand: string;

  @Column({ name: 'modelo', type: 'varchar' })
  model: string;

  @Column({ name: 'peso_libras', type: 'double precision' })
  weightLbs: number;

  @Column({ name: 'id_bola_catalogo', type: 'varchar', nullable: true })
  catalogBallId: string | null;

  @Column({ name: 'nucleo', type: 'varchar', nullable: true })
  coreName: string | null;

  @Column({ name: 'tipo_nucleo', type: 'varchar', nullable: true })
  coreType: string | null;

  @Column({ name: 'rg', type: 'double precision', nullable: true })
  coreRg: number | null;

  @Column({ name: 'diferencial', type: 'double precision', nullable: true })
  coreDiff: number | null;

  @Column({
    name: 'diferencial_intermediario',
    type: 'double precision',
    nullable: true,
  })
  coreIntDiff: number | null;

  @Column({ name: 'coverstock', type: 'varchar', nullable: true })
  coverstockName: string | null;

  @Column({ name: 'tipo_coverstock', type: 'varchar', nullable: true })
  coverstockType: string | null;

  @Column({ name: 'acabamento_fabrica', type: 'varchar', nullable: true })
  factoryFinish: string | null;

  @Column({ name: 'data_lancamento', type: 'date', nullable: true })
  releaseDate: string | null;

  @Column({ name: 'imagem_url', type: 'varchar', nullable: true })
  imageUrl: string | null;

  @Column({ name: 'miniatura_url', type: 'varchar', nullable: true })
  thumbnailUrl: string | null;

  @Column({ name: 'pin_to_pap', type: 'double precision', default: 0 })
  pinToPap: number;

  @Column({ name: 'psa_to_pap', type: 'double precision', default: 0 })
  psaToPap: number;

  @Column({ name: 'pin_to_cog', type: 'double precision', default: 0 })
  pinToCog: number;

  @Column({ name: 'medio_lateral', type: 'double precision', default: 0 })
  medioLateral: number;

  @Column({ name: 'medio_frontal', type: 'double precision', default: 0 })
  medioFrontal: number;

  @Column({ name: 'anelar_lateral', type: 'double precision', default: 0 })
  anelarLateral: number;

  @Column({ name: 'anelar_frontal', type: 'double precision', default: 0 })
  anelarFrontal: number;

  @Column({ name: 'observacoes', type: 'varchar', nullable: true })
  notes: string | null;
}
