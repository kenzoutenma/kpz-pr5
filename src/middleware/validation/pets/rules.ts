import validator from 'validator';

import { Rule, str } from 'middleware/validation/common/makeValidator';
import { isInt, length, oneOf } from 'middleware/validation/common/rules';

export const rules: Record<string, Rule> = {
  name: { required: true, test: length(1, 50) },
  species: { required: true, test: length(1, 30) },
  breed: { test: length(0, 50) },
  birthDate: { test: (v) => (validator.isISO8601(str(v)) ? null : 'must be an ISO 8601 date') },
  sex: { required: true, test: oneOf(['M', 'F']) },
  chipNumber: { test: length(0, 15) },
  ownerId: { required: true, test: isInt },
};
