import { Router } from 'express';

import { healthRoutes } from './healthRoutes.js';
import { queueRoutes } from './queueRoutes.js';
import { authRoutes } from './authRoutes.js';

export const routes = Router();

routes.use('/health', healthRoutes);
routes.use('/auth', authRoutes);
routes.use('/queues', queueRoutes);
