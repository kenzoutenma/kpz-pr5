import { Request, Response, NextFunction } from 'express';

import { VeterinarianResponseDTO } from 'dto/response/VeterinarianResponseDTO';
import { VeterinarianService } from 'services/VeterinarianService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new VeterinarianService().findAll();
    res.customSuccess(
      200,
      'List of veterinarians.',
      data.map((item) => new VeterinarianResponseDTO(item)),
    );
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
