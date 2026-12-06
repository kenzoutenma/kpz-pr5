import { getRepository } from 'typeorm';

import { CreateVeterinarianDto, UpdateVeterinarianDto } from 'dto/veterinarian.dto';
import { ClinicService } from 'orm/entities/clinicServices/ClinicService';
import { Veterinarian } from 'orm/entities/veterinarians/Veterinarian';
import { CustomError } from 'utils/response/custom-error/CustomError';

import { dbError, notFound } from './errors';

const repo = () => getRepository(Veterinarian);
const relations = ['services'];

const findById = async (id: number) => {
  const vet = await repo().findOne(id, { relations });
  if (!vet) throw notFound('Veterinarian', id);
  return vet;
};

const loadServices = async (ids: number[]) => {
  const unique = [...new Set(ids.map(Number))];
  const services = unique.length ? await getRepository(ClinicService).findByIds(unique) : [];
  const missing = unique.filter((id) => !services.some((s) => s.id === id));
  if (missing.length) {
    throw new CustomError(404, 'General', `Clinic service with id:${missing[0]} not found.`, [
      'Clinic service not found.',
    ]);
  }
  return services;
};

export const veterinarianService = {
  findAll: () => repo().find({ relations, order: { id: 'ASC' } }),
  findById,
  async create({ serviceIds, ...dto }: CreateVeterinarianDto) {
    const services = serviceIds ? await loadServices(serviceIds) : [];
    try {
      const saved = await repo().save(repo().create({ ...dto, services }));
      return findById(saved.id);
    } catch (err) {
      throw dbError(err, 'Veterinarian');
    }
  },
  async update(id: number, { serviceIds, ...dto }: UpdateVeterinarianDto) {
    const vet = await findById(id);
    const services = serviceIds ? await loadServices(serviceIds) : vet.services;
    try {
      await repo().save(repo().create({ ...vet, ...dto, services }));
      return findById(id);
    } catch (err) {
      throw dbError(err, 'Veterinarian');
    }
  },
  async remove(id: number) {
    const vet = await findById(id);
    try {
      await repo().delete(id);
    } catch (err) {
      throw dbError(err, 'Veterinarian', 'delete');
    }
    return vet;
  },
};
