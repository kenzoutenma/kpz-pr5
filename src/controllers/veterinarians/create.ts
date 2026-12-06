import { Request, Response, NextFunction } from 'express';

import { VeterinarianResponseDTO } from 'dto/response/VeterinarianResponseDTO';
import { VeterinarianService } from 'services/VeterinarianService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new VeterinarianService().create(req.body);
    res.customSuccess(201, 'Veterinarian successfully created.', new VeterinarianResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
