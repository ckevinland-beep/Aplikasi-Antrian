import jwt from 'jsonwebtoken';

import { ApiError } from '../apiError.js';
import { config } from '../config/index.js';

export function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header) {
    throw new ApiError(
      401,
      'UNAUTHENTICATED',
      'Token autentikasi diperlukan.'
    );
  }

  const [skema, token] = header.split(' ');

  if (skema !== 'Bearer' || !token) {
    throw new ApiError(
      401,
      'UNAUTHENTICATED',
      'Format token autentikasi tidak valid.'
    );
  }

  try {
    const isi = jwt.verify(token, config.jwtSecret);

    req.user = {
      id: isi.sub,
      role: isi.role,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(
        401,
        'TOKEN_EXPIRED',
        'Sesi telah berakhir. Silakan login kembali.'
      );
    }

    throw new ApiError(
      401,
      'INVALID_TOKEN',
      'Token autentikasi tidak valid.'
    );
  }
}
