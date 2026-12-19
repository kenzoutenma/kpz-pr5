import { getRepository } from 'typeorm';

import { CreateClinicServiceDto, UpdateClinicServiceDto } from 'dto/clinicService.dto';
import { ClinicService } from 'orm/entities/clinicServices/ClinicService';

import { dbError, notFound } from './errors';

export class ClinicServiceService {
  private repository = getRepository(ClinicService);

  async findAll(): Promise<ClinicService[]> {
    return this.repository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<ClinicService> {
    const service = await this.repository.findOne(id, { relations: ['veterinarians'] });
    if (!service) throw notFound('Clinic service', id);
    return service;
  }

  async create(data: CreateClinicServiceDto): Promise<ClinicService> {
    try {
      const saved = await this.repository.save(this.repository.create({ ...data, basePrice: String(data.basePrice) }));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Clinic service');
    }
  }

  async update(id: number, data: UpdateClinicServiceDto): Promise<ClinicService> {
    await this.findOne(id);
    try {
      const { basePrice, ...rest } = data;
      await this.repository.save(
        this.repository.create({ ...rest, ...(basePrice !== undefined && { basePrice: String(basePrice) }), id }),
      );
      return this.findOne(id);
    } catch (err) {
      throw dbError(err, 'Clinic service');
    }
  }

  async delete(id: number): Promise<ClinicService> {
    const service = await this.findOne(id);
    try {
      await this.repository.delete(id);
    } catch (err) {
      throw dbError(err, 'Clinic service', 'delete');
    }
    return service;
  }
}
