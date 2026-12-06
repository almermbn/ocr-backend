import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { CamisaModelo } from './camisa-modelo.entity';

@Entity('camisas_votos')
@Unique('uq_camisa_voto_jogador', ['idJogador'])
export class CamisaVoto {
  @PrimaryGeneratedColumn({ name: 'id_voto', type: 'integer' })
  idVoto: number;

  @Column({ name: 'id_camisa', type: 'integer' })
  idCamisa: number;

  @Column({ name: 'id_jogador', type: 'integer' })
  idJogador: number;

  @ManyToOne(() => CamisaModelo, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_camisa' })
  camisa: CamisaModelo;
}
