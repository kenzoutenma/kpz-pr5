import { getRepository } from 'typeorm';

import { CreateClinicServiceDto, UpdateClinicServiceDto } from 'dto/clinicService.dto';
import { ClinicService } from 'orm/entities/clinicServices/ClinicService';

import { dbError, notFound } from './errors';

const repo = () => getRepository(ClinicService);

const findById = async (id: number) => {
  const service = await repo().findOne(id, { relations: ['veterinarians'] });
  if (!service) throw notFound('Clinic service', id);
  return service;
};

export const clinicServiceService = {
  findAll: () => repo().find({ order: { id: 'ASC' } }),
  findById,
  async create(dto: CreateClinicServiceDto) {
    try {
      const saved = await repo().save(repo().create({ ...dto, basePrice: String(dto.basePrice) }));
      return findById(saved.id);
    } catch (err) {
      throw dbError(err, 'Clinic service');
    }
  },
  async update(id: number, dto: UpdateClinicServiceDto) {
    await findById(id);
    try {
      const { basePrice, ...rest } = dto;
      await repo().save(
        repo().create({ ...rest, ...(basePrice !== undefined && { basePrice: String(basePrice) }), id }),
      );
      return findById(id);
    } catch (err) {
      throw dbError(err, 'Clinic service');
    }
  },
  async remove(id: number) {
    const service = await findById(id);
    try {
      await repo().delete(id);
    } catch (err) {
      throw dbError(err, 'Clinic service', 'delete');
    }
    return service;
  },
};
