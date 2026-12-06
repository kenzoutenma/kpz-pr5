import { Request, Response, NextFunction } from 'express';

import { OwnerResponseDTO } from 'dto/response/OwnerResponseDTO';
import { OwnerService } from 'services/OwnerService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new OwnerService().delete(id);
    res.customSuccess(200, 'Owner successfully deleted.', new OwnerResponseDTO(data));
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
