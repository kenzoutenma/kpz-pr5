import { Request, Response, NextFunction } from 'express';

import { VeterinarianResponseDTO } from 'dto/response/VeterinarianResponseDTO';
import { VeterinarianService } from 'services/VeterinarianService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new VeterinarianService().update(id, req.body);
    res.customSuccess(200, 'Veterinarian successfully saved.', new VeterinarianResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
