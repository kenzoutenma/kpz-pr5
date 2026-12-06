import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  OneToMany,
} from 'typeorm';

import { Appointment } from '../appointments/Appointment';
import { Veterinarian } from '../veterinarians/Veterinarian';

@Entity('clinic_services')
export class ClinicService {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100, unique: true })
  name: string;

  @Column({ length: 50 })
  category: string;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  basePrice: string;

  @Column({ type: 'int' })
  durationMinutes: number;

  @ManyToMany(() => Veterinarian, (veterinarian) => veterinarian.services)
  veterinarians: Veterinarian[];

  @OneToMany(() => Appointment, (appointment) => appointment.service)
  appointments: Appointment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
