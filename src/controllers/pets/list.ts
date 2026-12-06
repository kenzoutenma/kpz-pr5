import { Request, Response, NextFunction } from 'express';

import { petService } from 'services/pet.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await petService.findAll();
    res.customSuccess(200, 'List of pets.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
