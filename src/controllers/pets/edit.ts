import { Request, Response, NextFunction } from 'express';

import { PetResponseDTO } from 'dto/response/PetResponseDTO';
import { PetService } from 'services/PetService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new PetService().update(id, req.body);
    res.customSuccess(200, 'Pet successfully saved.', new PetResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
