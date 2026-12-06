import { Router } from 'express';

import appointments from './appointments';
import auth from './auth';
import clinicServices from './clinic-services';
import owners from './owners';
import pets from './pets';
import users from './users';
import veterinarians from './veterinarians';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/owners', owners);
router.use('/pets', pets);
router.use('/veterinarians', veterinarians);
router.use('/clinic-services', clinicServices);
router.use('/appointments', appointments);

export default router;
