import validator from 'validator';

import { Rule, str } from 'middleware/validation/common/makeValidator';
import { length } from 'middleware/validation/common/rules';

export const rules: Record<string, Rule> = {
  name: { required: true, test: length(1, 100) },
  category: { required: true, test: length(1, 50) },
  basePrice: {
    required: true,
    test: (v) => (validator.isDecimal(str(v)) && Number(v) > 0 ? null : 'must be a decimal greater than 0'),
  },
  durationMinutes: {
    required: true,
    test: (v) => (validator.isInt(str(v), { min: 1 }) ? null : 'must be an integer >= 1'),
  },
};
