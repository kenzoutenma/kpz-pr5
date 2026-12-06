import { Request, Response, NextFunction } from 'express';

import { OwnerService } from 'services/OwnerService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const data = await new OwnerService().update(id, req.body);
    res.customSuccess(200, 'Owner successfully saved.', data);
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
