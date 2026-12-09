import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('trajetorias_jogadas')
export class TrajetoriaJogada {
  @PrimaryGeneratedColumn({ name: 'id_trajetoria', type: 'integer' })
  id: number;

  @Column({ name: 'id_jogador', type: 'integer' })
  playerId: number;

  @Column({ name: 'data_jogada', type: 'timestamptz' })
  dataJogada: Date;

  @Column({ name: 'lateralidade', type: 'varchar' })
  lateralidade: string;

  @Column({ name: 'metricas', type: 'jsonb' })
  metricas: Record<string, unknown>;

  @Column({ name: 'trajetoria', type: 'jsonb' })
  trajetoria: unknown[];

  @Column({ name: 'observacoes', type: 'varchar', nullable: true })
  observacoes: string | null;
}
