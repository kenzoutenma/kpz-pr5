import validator from 'validator';

import { Rule, str } from 'middleware/validation/common/makeValidator';
import { length } from 'middleware/validation/common/rules';

export const rules: Record<string, Rule> = {
  fullName: { required: true, test: length(1, 100) },
  phone: { required: true, test: (v) => (/^\+?[0-9\s()-]{7,20}$/.test(str(v)) ? null : 'invalid phone number') },
  email: { test: (v) => (validator.isEmail(str(v)) ? null : 'must be a valid email') },
  address: { test: length(0, 255) },
};
