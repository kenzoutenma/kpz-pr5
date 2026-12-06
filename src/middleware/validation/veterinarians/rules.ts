import { Rule } from 'middleware/validation/common/makeValidator';
import { isInt, length } from 'middleware/validation/common/rules';

export const rules: Record<string, Rule> = {
  fullName: { required: true, test: length(1, 100) },
  specialization: { test: length(0, 100) },
  phone: { test: length(0, 20) },
  serviceIds: {
    test: (v) => (Array.isArray(v) && v.every((x) => isInt(x) === null) ? null : 'must be an array of integers'),
  },
};
