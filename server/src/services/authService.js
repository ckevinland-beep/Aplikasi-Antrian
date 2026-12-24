import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { getPool } from '../config/database.js';
import { config } from '../config/index.js';

/* Format hasil service. */
function berhasil(data) {
  return { ok: true, ...data };
}

function ditolak(code, message) {
  return { ok: false, code, message };
}

/* Pesan kegagalan dibuat umum agar tidak membocorkan akun yang terdaftar. */
const PESAN_GAGAL = 'Email atau password tidak valid.';

/* Membuat token JWT untuk pengguna yang berhasil login. */
function terbitkanToken(pengguna) {
  return jwt.sign(
    { role: pengguna.role },
    config.jwtSecret,
    {
      subject: String(pengguna.id),
      expiresIn: config.jwtExpiresIn,
    }
  );
}

/* Memeriksa kredensial pengguna. */
export async function login(email, password) {
  const db = getPool();

  const [baris] = await db.execute(
    `SELECT id, name, email, password_hash, role
     FROM users
     WHERE email = ?`,
    [email]
  );

  const pengguna = baris[0] ?? null;

  /* Tetap lakukan perbandingan hash meskipun email tidak ditemukan. */
  const hash = pengguna?.password_hash ??
    '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinv';

  const cocok = await bcrypt.compare(password, hash);

  if (!pengguna || !cocok) {
    return ditolak('INVALID_CREDENTIALS', PESAN_GAGAL);
  }

  return berhasil({
    token: terbitkanToken(pengguna),
    user: {
      id: pengguna.id,
      name: pengguna.name,
      email: pengguna.email,
      role: pengguna.role,
    },
  });
}
