import { Request, Response, NextFunction } from 'express';

import { clinicServiceService } from 'services/clinicService.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await clinicServiceService.create(req.body);
    res.customSuccess(201, 'Clinic service successfully created.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
