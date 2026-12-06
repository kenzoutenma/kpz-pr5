import { getRepository } from 'typeorm';

import { CreateVeterinarianDto, UpdateVeterinarianDto } from 'dto/veterinarian.dto';
import { ClinicService } from 'orm/entities/clinicServices/ClinicService';
import { Veterinarian } from 'orm/entities/veterinarians/Veterinarian';
import { CustomError } from 'utils/response/custom-error/CustomError';

import { dbError, notFound } from './errors';

export class VeterinarianService {
  private repository = getRepository(Veterinarian);
  private relations = ['services'];

  async findAll(): Promise<Veterinarian[]> {
    return this.repository.find({ relations: this.relations, order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Veterinarian> {
    const vet = await this.repository.findOne(id, { relations: this.relations });
    if (!vet) throw notFound('Veterinarian', id);
    return vet;
  }

  async create({ serviceIds, ...data }: CreateVeterinarianDto): Promise<Veterinarian> {
    const services = serviceIds ? await this.loadServices(serviceIds) : [];
    try {
      const saved = await this.repository.save(this.repository.create({ ...data, services }));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Veterinarian');
    }
  }

  async update(id: number, { serviceIds, ...data }: UpdateVeterinarianDto): Promise<Veterinarian> {
    const vet = await this.findOne(id);
    const services = serviceIds ? await this.loadServices(serviceIds) : vet.services;
    try {
      await this.repository.save(this.repository.create({ ...vet, ...data, services }));
      return this.findOne(id);
    } catch (err) {
      throw dbError(err, 'Veterinarian');
    }
  }

  async delete(id: number): Promise<Veterinarian> {
    const vet = await this.findOne(id);
    try {
      await this.repository.delete(id);
    } catch (err) {
      throw dbError(err, 'Veterinarian', 'delete');
    }
    return vet;
  }

  private async loadServices(ids: number[]): Promise<ClinicService[]> {
    const unique = [...new Set(ids.map(Number))];
    const services = unique.length ? await getRepository(ClinicService).findByIds(unique) : [];
    const missing = unique.filter((id) => !services.some((s) => s.id === id));
    if (missing.length) {
      throw new CustomError(404, 'General', `Clinic service with id:${missing[0]} not found.`, [
        'Clinic service not found.',
      ]);
    }
    return services;
  }
}
