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

const repo = () => getRepository(Appointment);

const query = () =>
  repo()
    .createQueryBuilder('appointment')
    .leftJoinAndSelect('appointment.pet', 'pet')
    .leftJoinAndSelect('pet.owner', 'owner')
    .leftJoinAndSelect('appointment.veterinarian', 'veterinarian')
    .leftJoinAndSelect('appointment.service', 'service')
    .orderBy('appointment.scheduledAt', 'ASC');

const findById = async (id: number) => {
  const appointment = await query().where('appointment.id = :id', { id }).getOne();
  if (!appointment) throw notFound('Appointment', id);
  return appointment;
};

const checkRefs = async (dto: UpdateAppointmentDto) => {
  if (dto.petId !== undefined) await assertExists(Pet, 'Pet', dto.petId);
  if (dto.veterinarianId !== undefined) await assertExists(Veterinarian, 'Veterinarian', dto.veterinarianId);
  if (dto.serviceId !== undefined) await assertExists(ClinicService, 'Clinic service', dto.serviceId);
};

export const appointmentService = {
  findAll({ date, veterinarianId, status }: AppointmentFilters = {}) {
    const qb = query();
    if (date) qb.andWhere('DATE(appointment.scheduledAt) = :date', { date });
    if (veterinarianId !== undefined)
      qb.andWhere('appointment.veterinarianId = :veterinarianId', { veterinarianId: Number(veterinarianId) });
    if (status) qb.andWhere('appointment.status = :status', { status });
    return qb.getMany();
  },
  findById,
  async create(dto: CreateAppointmentDto) {
    await checkRefs(dto);
    try {
      const saved = await repo().save(repo().create(dto));
      return findById(saved.id);
    } catch (err) {
      throw dbError(err, 'Appointment');
    }
  },
  async update(id: number, dto: UpdateAppointmentDto) {
    await findById(id);
    await checkRefs(dto);
    try {
      await repo().save(repo().create({ ...dto, id }));
      return findById(id);
    } catch (err) {
      throw dbError(err, 'Appointment');
    }
  },
  async remove(id: number) {
    const appointment = await findById(id);
    try {
      await repo().delete(id);
    } catch (err) {
      throw dbError(err, 'Appointment', 'delete');
    }
    return appointment;
  },
};
