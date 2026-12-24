import { Router } from 'express';

import { postLogin } from '../controllers/authController.js';
import { validateLogin } from '../middleware/validateLogin.js';

export const authRoutes = Router();

authRoutes.post('/login', validateLogin, postLogin);
