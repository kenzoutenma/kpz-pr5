import { Request, Response, NextFunction } from 'express';

import { AppointmentResponseDTO } from 'dto/response/AppointmentResponseDTO';
import { AppointmentService, AppointmentFilters } from 'services/AppointmentService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new AppointmentService().findAll(req.query as AppointmentFilters);
    res.customSuccess(
      200,
      'List of appointments.',
      data.map((item) => new AppointmentResponseDTO(item)),
    );
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
