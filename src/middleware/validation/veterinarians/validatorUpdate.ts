import { makeValidator } from 'middleware/validation/common/makeValidator';

import { rules } from './rules';

export const validatorUpdate = makeValidator('Veterinarian', rules, false);
