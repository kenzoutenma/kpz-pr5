import { makeValidator } from 'middleware/validation/common/makeValidator';

import { rules } from './rules';

export const validatorCreate = makeValidator('Veterinarian', rules, true);
