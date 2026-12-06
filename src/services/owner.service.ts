import { getRepository } from 'typeorm';

import { CreateOwnerDto, UpdateOwnerDto } from 'dto/owner.dto';
import { Owner } from 'orm/entities/owners/Owner';

import { dbError, notFound } from './errors';

const relations = ['pets'];
const repo = () => getRepository(Owner);

const findById = async (id: number) => {
  const owner = await repo().findOne(id, { relations });
  if (!owner) throw notFound('Owner', id);
  return owner;
};

export const ownerService = {
  findAll: () => repo().find({ relations, order: { id: 'ASC' } }),
  findById,
  async create(dto: CreateOwnerDto) {
    try {
      const saved = await repo().save(repo().create(dto));
      return findById(saved.id);
    } catch (err) {
      throw dbError(err, 'Owner');
    }
  },
  async update(id: number, dto: UpdateOwnerDto) {
    await findById(id);
    try {
      await repo().save(repo().create({ ...dto, id }));
      return findById(id);
    } catch (err) {
      throw dbError(err, 'Owner');
    }
  },
  async remove(id: number) {
    const owner = await findById(id);
    try {
      await repo().delete(id);
    } catch (err) {
      throw dbError(err, 'Owner', 'delete');
    }
    return owner;
  },
};
