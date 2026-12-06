import { Request, Response, NextFunction } from 'express';

import { appointmentService } from 'services/appointment.service';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await appointmentService.update(id, req.body);
    res.customSuccess(200, 'Appointment successfully saved.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
