import validator from 'validator';

import { Rule, str } from 'middleware/validation/common/makeValidator';
import { isInt, length, oneOf } from 'middleware/validation/common/rules';

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export const rules: Record<string, Rule> = {
  scheduledAt: { required: true, test: (v) => (validator.isISO8601(str(v)) ? null : 'must be an ISO 8601 date-time') },
  status: { test: oneOf(STATUSES) },
  cancelReason: { test: length(0, 255) },
  petId: { required: true, test: isInt },
  veterinarianId: { required: true, test: isInt },
  serviceId: { required: true, test: isInt },
};
