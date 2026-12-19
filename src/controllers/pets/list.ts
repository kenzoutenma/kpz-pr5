import { Request, Response, NextFunction } from 'express';

import { PetResponseDTO } from 'dto/response/PetResponseDTO';
import { PetService } from 'services/PetService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new PetService().findAll();
    res.customSuccess(
      200,
      'List of pets.',
      data.map((item) => new PetResponseDTO(item)),
    );
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
