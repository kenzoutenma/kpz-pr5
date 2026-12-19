import { getRepository } from 'typeorm';

import { CreateAppointmentDto, UpdateAppointmentDto } from 'dto/appointment.dto';
import { Appointment } from 'orm/entities/appointments/Appointment';
import { AppointmentStatus } from 'orm/entities/appointments/types';
import { ClinicService } from 'orm/entities/clinicServices/ClinicService';
import { Pet } from 'orm/entities/pets/Pet';
import { Veterinarian } from 'orm/entities/veterinarians/Veterinarian';

import { assertExists, dbError, notFound } from './errors';

export interface AppointmentFilters {
  date?: string; // YYYY-MM-DD
  veterinarianId?: number | string;
  status?: AppointmentStatus;
}

export class AppointmentService {
  private repository = getRepository(Appointment);

  async findAll({ date, veterinarianId, status }: AppointmentFilters = {}): Promise<Appointment[]> {
    const qb = this.query();
    if (date) qb.andWhere('DATE(appointment.scheduledAt) = :date', { date });
    if (veterinarianId !== undefined)
      qb.andWhere('appointment.veterinarianId = :veterinarianId', { veterinarianId: Number(veterinarianId) });
    if (status) qb.andWhere('appointment.status = :status', { status });
    return qb.getMany();
  }

  async findOne(id: number): Promise<Appointment> {
    const appointment = await this.query().where('appointment.id = :id', { id }).getOne();
    if (!appointment) throw notFound('Appointment', id);
    return appointment;
  }

  async create(data: CreateAppointmentDto): Promise<Appointment> {
    await this.checkRefs(data);
    try {
      const saved = await this.repository.save(this.repository.create(data));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Appointment');
    }
  }

  async update(id: number, data: UpdateAppointmentDto): Promise<Appointment> {
    await this.findOne(id);
    await this.checkRefs(data);
    try {
      await this.repository.save(this.repository.create({ ...data, id }));
      return this.findOne(id);
    } catch (err) {
      throw dbError(err, 'Appointment');
    }
  }

  async delete(id: number): Promise<Appointment> {
    const appointment = await this.findOne(id);
    try {
      await this.repository.delete(id);
    } catch (err) {
      throw dbError(err, 'Appointment', 'delete');
    }
    return appointment;
  }

  // Joins pet (with its owner), veterinarian and service in one query.
  private query() {
    return this.repository
      .createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.pet', 'pet')
      .leftJoinAndSelect('pet.owner', 'owner')
      .leftJoinAndSelect('appointment.veterinarian', 'veterinarian')
      .leftJoinAndSelect('appointment.service', 'service')
      .orderBy('appointment.scheduledAt', 'ASC');
  }

  private async checkRefs(data: UpdateAppointmentDto): Promise<void> {
    if (data.petId !== undefined) await assertExists(Pet, 'Pet', data.petId);
    if (data.veterinarianId !== undefined) await assertExists(Veterinarian, 'Veterinarian', data.veterinarianId);
    if (data.serviceId !== undefined) await assertExists(ClinicService, 'Clinic service', data.serviceId);
  }
}
