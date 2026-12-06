import { Request, Response, NextFunction } from 'express';

import { petService } from 'services/pet.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await petService.update(id, req.body);
    res.customSuccess(200, 'Pet successfully saved.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
