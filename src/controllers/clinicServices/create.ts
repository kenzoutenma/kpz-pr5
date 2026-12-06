import { Request, Response, NextFunction } from 'express';

import { ClinicServiceResponseDTO } from 'dto/response/ClinicServiceResponseDTO';
import { ClinicServiceService } from 'services/ClinicServiceService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new ClinicServiceService().create(req.body);
    res.customSuccess(201, 'Clinic service successfully created.', new ClinicServiceResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
