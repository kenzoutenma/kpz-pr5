import { getRepository } from 'typeorm';

import { CreateOwnerDto, UpdateOwnerDto } from 'dto/owner.dto';
import { Owner } from 'orm/entities/owners/Owner';

import { dbError, notFound } from './errors';

export class OwnerService {
  private repository = getRepository(Owner);
  private relations = ['pets'];

  async findAll(): Promise<Owner[]> {
    return this.repository.find({ relations: this.relations, order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Owner> {
    const owner = await this.repository.findOne(id, { relations: this.relations });
    if (!owner) throw notFound('Owner', id);
    return owner;
  }

  async create(data: CreateOwnerDto): Promise<Owner> {
    try {
      const saved = await this.repository.save(this.repository.create(data));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Owner');
    }
  }

  async update(id: number, data: UpdateOwnerDto): Promise<Owner> {
    await this.findOne(id);
    try {
      await this.repository.save(this.repository.create({ ...data, id }));
      return this.findOne(id);
    } catch (err) {
      throw dbError(err, 'Owner');
    }
  }

  async delete(id: number): Promise<Owner> {
    const owner = await this.findOne(id);
    try {
      await this.repository.delete(id);
    } catch (err) {
      throw dbError(err, 'Owner', 'delete');
    }
    return owner;
  }
}
