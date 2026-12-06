import { Request, Response, NextFunction } from 'express';

import { clinicServiceService } from 'services/clinicService.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await clinicServiceService.findAll();
    res.customSuccess(200, 'List of clinic services.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
