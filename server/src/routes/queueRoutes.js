import { Router } from 'express';

import {
  getQueues,
  getQueue,
  postQueue,
  patchQueue,
  deleteQueueById,
  postCallNext,
  postComplete,
} from '../controllers/queueController.js';

import {
  validateQueueQuery,
  validateQueueId,
  validateQueueBody,
} from '../middleware/validateQueue.js';

import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

export const queueRoutes = Router();

/* Middleware khusus petugas ADMIN. */
const penjagaPetugas = [authenticate, authorize('ADMIN')];

/* Aksi petugas: panggil antrean berikutnya. */
queueRoutes.post('/next', ...penjagaPetugas, postCallNext);

/* Daftar dan pembuatan antrean tetap publik. */
queueRoutes.get('/', validateQueueQuery, getQueues);
queueRoutes.post('/', postQueue);

/* Operasi berdasarkan ID antrean. */
queueRoutes.get('/:id', validateQueueId, getQueue);

queueRoutes.patch(
  '/:id',
  ...penjagaPetugas,
  validateQueueId,
  validateQueueBody,
  patchQueue
);

queueRoutes.delete(
  '/:id',
  ...penjagaPetugas,
  validateQueueId,
  deleteQueueById
);

/* Menyelesaikan antrean yang sedang dipanggil. */
queueRoutes.post(
  '/:id/complete',
  ...penjagaPetugas,
  validateQueueId,
  postComplete
);
