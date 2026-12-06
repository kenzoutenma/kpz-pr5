import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne } from 'typeorm';

import { ClinicService } from '../clinicServices/ClinicService';
import { Pet } from '../pets/Pet';
import { Veterinarian } from '../veterinarians/Veterinarian';

import { AppointmentStatus } from './types';

@Entity('appointments')
export class Appointment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @Column({ default: 'PENDING' as AppointmentStatus, length: 20 })
  status: AppointmentStatus;

  @Column({ length: 255, nullable: true })
  cancelReason: string;

  @Column()
  petId: number;

  @ManyToOne(() => Pet, (pet) => pet.appointments, { nullable: false, onDelete: 'CASCADE' })
  pet: Pet;

  @Column()
  veterinarianId: number;

  @ManyToOne(() => Veterinarian, (veterinarian) => veterinarian.appointments, { nullable: false, onDelete: 'RESTRICT' })
  veterinarian: Veterinarian;

  @Column()
  serviceId: number;

  @ManyToOne(() => ClinicService, (service) => service.appointments, { nullable: false, onDelete: 'RESTRICT' })
  service: ClinicService;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
