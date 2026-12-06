import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { Appointment } from '../appointments/Appointment';
import { Owner } from '../owners/Owner';

import { PetSex } from './types';

@Entity('pets')
export class Pet {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column({ length: 30 })
  species: string;

  @Column({ length: 50, nullable: true })
  breed: string;

  @Column({ type: 'date', nullable: true })
  birthDate: string;

  @Column({ length: 1 })
  sex: PetSex;

  @Column({ length: 15, nullable: true, unique: true })
  chipNumber: string;

  @Column()
  ownerId: number;

  @ManyToOne(() => Owner, (owner) => owner.pets, { nullable: false, onDelete: 'CASCADE' })
  owner: Owner;

  @OneToMany(() => Appointment, (appointment) => appointment.pet)
  appointments: Appointment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
