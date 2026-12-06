import { Request, Response, NextFunction } from 'express';

import { appointmentService, AppointmentFilters } from 'services/appointment.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await appointmentService.findAll(req.query as AppointmentFilters);
    res.customSuccess(200, 'List of appointments.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
