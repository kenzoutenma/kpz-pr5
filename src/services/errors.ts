import { EntityTarget, getRepository } from 'typeorm';

import { CustomError } from 'utils/response/custom-error/CustomError';

export const notFound = (entity: string, id: number | string) =>
  new CustomError(404, 'General', `${entity} with id:${id} not found.`, [`${entity} not found.`]);

// Throws a 404 naming the missing referenced entity.
export const assertExists = async (target: EntityTarget<unknown>, entity: string, id: number) => {
  if (!(await getRepository(target).findOne(id))) throw notFound(entity, id);
};

// Maps Postgres errors to CustomError; the raw error is kept as errorRaw.
export const dbError = (err: any, entity: string, action: 'save' | 'delete' = 'save'): CustomError => {
  if (err instanceof CustomError) return err;
  if (err?.code === '23505') return new CustomError(409, 'Raw', `${entity} violates a unique constraint.`, null, err);
  if (err?.code === '23503' && action === 'delete') {
    return new CustomError(
      409,
      'General',
      `${entity} is still referenced by other records and cannot be deleted.`,
      null,
      err,
    );
  }
  return new CustomError(400, 'Raw', 'Error', null, err);
};
