import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('camisas_modelos')
export class CamisaModelo {
  @PrimaryGeneratedColumn({ name: 'id_camisa', type: 'integer' })
  id: number;

  @Column({ name: 'nome', type: 'varchar' })
  name: string;

  @Column({ name: 'url_imagem', type: 'varchar' })
  imageUrl: string;
}
