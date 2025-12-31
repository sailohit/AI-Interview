import { Router } from 'express';
import { login, getUsers, createUser, resetPassword } from '../controllers/usersController';
import { validate } from '../middleware/validate';
import { userValidators } from '../middleware/validators';

const router = Router();

router.post('/login', validate(userValidators.login), login);
router.get('/', getUsers);
router.post('/', validate(userValidators.create), createUser);
router.put('/:id/reset-password', validate(userValidators.resetPassword), resetPassword);

export default router;
