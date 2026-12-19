import { Request, Response, NextFunction } from 'express';

import { PetResponseDTO } from 'dto/response/PetResponseDTO';
import { PetService } from 'services/PetService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new PetService().create(req.body);
    res.customSuccess(201, 'Pet successfully created.', new PetResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
