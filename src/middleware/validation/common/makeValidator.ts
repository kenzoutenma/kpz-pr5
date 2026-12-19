import { Request, Response, NextFunction } from 'express';

import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

// A rule returns an error message, or null when the (present) value is valid.
export type Rule = { required?: boolean; test: (value: any) => string | null };

export const makeValidator = (entity: string, rules: Record<string, Rule>, isCreate: boolean) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const body = req.body ?? {};
    const errorsValidation: ErrorValidation[] = [];
    for (const [field, rule] of Object.entries(rules)) {
      const value = body[field];
      if (value === undefined || value === null || value === '') {
        if (isCreate && rule.required) errorsValidation.push({ [field]: `${field} is required` });
        continue;
      }
      const error = rule.test(value);
      if (error) errorsValidation.push({ [field]: error });
    }
    if (errorsValidation.length !== 0) {
      return next(new CustomError(400, 'Validation', `${entity} validation error`, null, null, errorsValidation));
    }
    return next();
  };
};

export const str = (value: any) => (typeof value === 'string' || typeof value === 'number' ? String(value) : '');
