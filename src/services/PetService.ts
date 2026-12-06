import { getRepository } from 'typeorm';

import { CreatePetDto, UpdatePetDto } from 'dto/pet.dto';
import { Owner } from 'orm/entities/owners/Owner';
import { Pet } from 'orm/entities/pets/Pet';

import { assertExists, dbError, notFound } from './errors';

export class PetService {
  private repository = getRepository(Pet);

  async findAll(): Promise<Pet[]> {
    return this.repository.find({ relations: ['owner'], order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Pet> {
    const pet = await this.repository.findOne(id, {
      relations: ['owner', 'appointments', 'appointments.veterinarian', 'appointments.service'],
    });
    if (!pet) throw notFound('Pet', id);
    return pet;
  }

  async create(data: CreatePetDto): Promise<Pet> {
    await assertExists(Owner, 'Owner', data.ownerId);
    try {
      const saved = await this.repository.save(this.repository.create(data));
      return this.findOne(saved.id);
    } catch (err) {
      throw dbError(err, 'Pet');
    }
  }

  async update(id: number, data: UpdatePetDto): Promise<Pet> {
    await this.findOne(id);
    if (data.ownerId !== undefined) await assertExists(Owner, 'Owner', data.ownerId);
    try {
      await this.repository.save(this.repository.create({ ...data, id }));
      return this.findOne(id);
    } catch (err) {
      throw dbError(err, 'Pet');
    }
  }

  async delete(id: number): Promise<Pet> {
    const pet = await this.findOne(id);
    try {
      await this.repository.delete(id);
    } catch (err) {
      throw dbError(err, 'Pet', 'delete');
    }
    return pet;
  }
}
