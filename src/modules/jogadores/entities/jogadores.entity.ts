import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Perfil } from './perfil.entity';

@Entity('jogadores')
export class Jogadores {
  @PrimaryGeneratedColumn({ name: 'id_jogador', type: 'integer' })
  idJogador: number;

  @Column({ name: 'nome', type: 'varchar' })
  nome: string;

  @Column({ name: 'login', type: 'varchar', nullable: true })
  login: string;

  @Column({ name: 'senha', type: 'varchar', nullable: true })
  senha: string;

  @Column({ name: 'mao_jogo', type: 'varchar', default: 'UMA_MAO' })
  maoJogo: string;

  @Column({ name: 'pin_to_pap', type: 'varchar', nullable: true })
  pinToPap: string | null;

  @Column({ name: 'psa_to_pap', type: 'varchar', nullable: true })
  psaToPap: string | null;

  @Column({ name: 'sentido', type: 'varchar', nullable: true })
  sentido: string | null;

  @Column({ name: 'span_medio', type: 'varchar', nullable: true })
  spanMedio: string | null;

  @Column({ name: 'span_anelar', type: 'varchar', nullable: true })
  spanAnelar: string | null;

  @Column({ name: 'pitch_polegar_vertical', type: 'varchar', nullable: true })
  pitchPolegarVertical: string | null;

  @Column({ name: 'pitch_polegar_lateral', type: 'varchar', nullable: true })
  pitchPolegarLateral: string | null;

  @Column({ name: 'bridge', type: 'varchar', nullable: true })
  bridge: string | null;

  @ManyToOne(() => Perfil)
  @JoinColumn({
    name: 'id_perfil',
    referencedColumnName: 'idPerfil',
  })
  perfil: Perfil;
}
