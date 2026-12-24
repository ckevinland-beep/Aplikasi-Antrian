import { ApiError } from '../apiError.js';
import { login } from '../services/authService.js';

/* POST /api/auth/login */
export async function postLogin(req, res) {
  const hasil = await login(req.body.email, req.body.password);

  if (!hasil.ok) {
    throw new ApiError(
      401,
      'INVALID_CREDENTIALS',
      'Email atau password tidak valid.'
    );
  }

  res.status(200).json({
    data: {
      token: hasil.token,
      user: hasil.user,
    },
  });
}
