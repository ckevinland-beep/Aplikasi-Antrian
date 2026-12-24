import { ApiError } from '../apiError.js';

export function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password.trim() ||
    email.length > 150 ||
    password.length > 200
  ) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'Email dan password wajib diisi dengan format yang benar.'
    );
  }

  req.body.email = email.trim();
  next();
}
