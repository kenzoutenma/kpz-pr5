import { Request, Response, NextFunction } from 'express';

import { OwnerResponseDTO } from 'dto/response/OwnerResponseDTO';
import { OwnerService } from 'services/OwnerService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await new OwnerService().findAll();
    res.customSuccess(
      200,
      'List of owners.',
      data.map((item) => new OwnerResponseDTO(item)),
    );
  } catch (err) {
    return next(err instanceof CustomError ? err : new CustomError(400, 'Raw', 'Error', null, err));
  }
};
