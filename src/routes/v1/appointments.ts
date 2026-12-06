import { Router } from 'express';

import { list, show, create, edit, destroy } from 'controllers/appointments';
import { validatorCreate, validatorUpdate } from 'middleware/validation/appointments';

const router = Router();

router.get('/', list);

router.get('/:id([0-9]+)', show);

router.post('/', [validatorCreate], create);

router.patch('/:id([0-9]+)', [validatorUpdate], edit);

router.delete('/:id([0-9]+)', destroy);

export default router;
