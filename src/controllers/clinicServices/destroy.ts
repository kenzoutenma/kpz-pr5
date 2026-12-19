import { Request, Response, NextFunction } from 'express';

import { ClinicServiceResponseDTO } from 'dto/response/ClinicServiceResponseDTO';
import { ClinicServiceService } from 'services/ClinicServiceService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new ClinicServiceService().delete(id);
    res.customSuccess(200, 'Clinic service successfully deleted.', new ClinicServiceResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
