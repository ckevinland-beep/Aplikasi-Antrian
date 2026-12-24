import { ApiError } from '../apiError.js';

export function authorize(...roles) {
  return function (req, res, next) {
    if (!req.user) {
      throw new Error(
        'authenticate harus dijalankan sebelum authorize.'
      );
    }

    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        'FORBIDDEN',
        'Aksi ini hanya untuk petugas dengan peran ADMIN.'
      );
    }

    next();
  };
}
