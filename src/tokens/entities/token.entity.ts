import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tokens')
export class Token {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 10, unique: true })
  symbol: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  imageUrl: string;

  @Column({ type: 'int', default: 6 })
  decimals: number;

  @Column({ type: 'bigint' })
  totalSupply: number;

  @Column({ type: 'varchar', unique: true })
  mintAddress: string;

  @Column({ type: 'uuid' })
  creatorId: string;

  @Column({ type: 'varchar' })
  creatorAddress: string;

  @Column({ type: 'boolean', default: false })
  isPreSale: boolean;

  @Column({ type: 'varchar', nullable: true })
  preSaleEndDate: string;

  @Column({ type: 'decimal', precision: 18, scale: 8, nullable: true })
  preSalePrice: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, nullable: true })
  preSaleMinInvestment: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, nullable: true })
  preSaleMaxInvestment: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, nullable: true })
  preSaleTarget: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  preSaleRaised: number;

  @Column({ type: 'simple-array' })
  tags: string[];

  @Column({ type: 'boolean', default: false })
  verified: boolean;

  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  price: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  marketCap: number;

  @Column({ type: 'decimal', precision: 18, scale: 8, default: 0 })
  volume24h: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  priceChange24h: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
