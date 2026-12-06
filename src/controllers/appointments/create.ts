import { Request, Response, NextFunction } from 'express';

import { AppointmentService } from 'services/AppointmentService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new AppointmentService().create(req.body);
    res.customSuccess(201, 'Appointment successfully created.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
