import validator from 'validator';

import { str } from './makeValidator';

export const length = (min: number, max: number) => (v: any) =>
  validator.isLength(str(v), { min, max }) ? null : `must be ${min}..${max} characters`;
export const isInt = (v: any) => (validator.isInt(str(v)) ? null : 'must be an integer');
export const oneOf = (values: string[]) => (v: any) =>
  values.includes(v) ? null : `must be one of: ${values.join(', ')}`;
