import { Request, Response, NextFunction } from 'express';

import { AppointmentResponseDTO } from 'dto/response/AppointmentResponseDTO';
import { AppointmentService } from 'services/AppointmentService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new AppointmentService().delete(id);
    res.customSuccess(200, 'Appointment successfully deleted.', new AppointmentResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
