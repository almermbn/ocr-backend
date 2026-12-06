import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Jogadores } from '../../jogadores/entities/jogadores.entity';
import { Torneio } from '../../torneios/entities/torneio.entity';

@Entity('participantes_torneio')
export class ParticipantesTorneio {
  @PrimaryGeneratedColumn({ name: 'id_participante_torneio' })
  idParticipanteTorneio: number;
  @ManyToOne(() => Torneio, (torneio) => torneio.participantes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'id_torneio', referencedColumnName: 'idTorneio' })
  torneio: Torneio;

  @ManyToOne(() => Jogadores, {})
  @JoinColumn({ name: 'id_jogador' })
  jogador: Jogadores;

  @Column({ name: 'id_grupo_inscricao', type: 'uuid', nullable: true })
  idGrupoInscricao: string | null;

  @Column({ name: 'categoria', type: 'varchar', nullable: true })
  categoria: string | null;

  @Column({ name: 'divisao', type: 'varchar', nullable: true })
  divisao: string | null;
}
