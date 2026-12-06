import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
  OneToMany,
} from 'typeorm';

import { Appointment } from '../appointments/Appointment';
import { ClinicService } from '../clinicServices/ClinicService';

@Entity('veterinarians')
export class Veterinarian {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  fullName: string;

  @Column({ length: 100, nullable: true })
  specialization: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @ManyToMany(() => ClinicService, (service) => service.veterinarians)
  @JoinTable({ name: 'veterinarian_services' })
  services: ClinicService[];

  @OneToMany(() => Appointment, (appointment) => appointment.veterinarian)
  appointments: Appointment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
