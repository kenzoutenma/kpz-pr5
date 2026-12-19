import { Request, Response, NextFunction } from 'express';

import { OwnerResponseDTO } from 'dto/response/OwnerResponseDTO';
import { OwnerService } from 'services/OwnerService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new OwnerService().findOne(id);
    res.customSuccess(200, 'Owner found.', new OwnerResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
