import { getRepository } from 'typeorm';

import { CreatePetDto, UpdatePetDto } from 'dto/pet.dto';
import { Owner } from 'orm/entities/owners/Owner';
import { Pet } from 'orm/entities/pets/Pet';

import { assertExists, dbError, notFound } from './errors';

const repo = () => getRepository(Pet);

const findById = async (id: number) => {
  const pet = await repo().findOne(id, {
    relations: ['owner', 'appointments', 'appointments.veterinarian', 'appointments.service'],
  });
  if (!pet) throw notFound('Pet', id);
  return pet;
};

export const petService = {
  findAll: () => repo().find({ relations: ['owner'], order: { id: 'ASC' } }),
  findById,
  async create(dto: CreatePetDto) {
    await assertExists(Owner, 'Owner', dto.ownerId);
    try {
      const saved = await repo().save(repo().create(dto));
      return findById(saved.id);
    } catch (err) {
      throw dbError(err, 'Pet');
    }
  },
  async update(id: number, dto: UpdatePetDto) {
    await findById(id);
    if (dto.ownerId !== undefined) await assertExists(Owner, 'Owner', dto.ownerId);
    try {
      await repo().save(repo().create({ ...dto, id }));
      return findById(id);
    } catch (err) {
      throw dbError(err, 'Pet');
    }
  },
  async remove(id: number) {
    const pet = await findById(id);
    try {
      await repo().delete(id);
    } catch (err) {
      throw dbError(err, 'Pet', 'delete');
    }
    return pet;
  },
};
