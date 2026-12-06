import { Request, Response, NextFunction } from 'express';

import { petService } from 'services/pet.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await petService.findById(id);
    res.customSuccess(200, 'Pet found.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
