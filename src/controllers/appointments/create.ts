import { Request, Response, NextFunction } from 'express';

import { appointmentService } from 'services/appointment.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await appointmentService.create(req.body);
    res.customSuccess(201, 'Appointment successfully created.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
