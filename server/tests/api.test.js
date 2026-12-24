import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

import { createApp } from '../src/app.js';
import {
  connectDatabase,
  closeDatabase,
  getPool,
} from '../src/config/database.js';
import { config } from '../src/config/index.js';

let server;
let baseUrl;

const antreanDibuat = [];

// Membuat token JWT khusus pengujian.
function buatToken(role = 'ADMIN', expiresIn = '1h') {
  return jwt.sign(
    { role },
    config.jwtSecret,
    {
      subject: '999999',
      expiresIn,
    }
  );
}

const tokenAdmin = buatToken('ADMIN');
const tokenPetugas = buatToken('PETUGAS');

function headerAdmin() {
  return {
    Authorization: `Bearer ${tokenAdmin}`,
  };
}

// Mengirim permintaan HTTP ke API.
async function request(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
}

// Membuat antrean melalui API dan mencatat ID-nya.
async function buatAntreanApi() {
  const response = await request('/api/queues', {
    method: 'POST',
  });

  assert.equal(response.status, 201);

  const hasil = await response.json();

  antreanDibuat.push(hasil.data.id);

  return hasil.data;
}

before(async () => {
  await connectDatabase();

  const app = createApp();

  server = app.listen(0, '127.0.0.1');

  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

// Menghapus hanya antrean yang dibuat oleh pengujian API.
afterEach(async () => {
  const db = getPool();

  for (const id of antreanDibuat.splice(0)) {
    await db.execute(
      'DELETE FROM queues WHERE id = ?',
      [id]
    );
  }
});

after(async () => {
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }
  } finally {
    await closeDatabase();
  }
});

// ==========================================
// HEALTH CHECK DAN ROUTING
// ==========================================

test('GET /api/health menghasilkan status 200', async () => {
  const response = await request('/api/health');

  assert.equal(response.status, 200);
});

test('GET /api/health mengembalikan identitas layanan', async () => {
  const response = await request('/api/health');
  const hasil = await response.json();

  assert.equal(hasil.data.service, 'queueapp-server');
  assert.equal(hasil.data.status, 'ok');
});

test('GET /api/health menghasilkan timestamp ISO', async () => {
  const response = await request('/api/health');
  const hasil = await response.json();

  assert.ok(!Number.isNaN(Date.parse(hasil.data.timestamp)));
});

test('GET alamat tidak dikenal menghasilkan 404', async () => {
  const response = await request('/api/alamat-tidak-ada');
  const hasil = await response.json();

  assert.equal(response.status, 404);
  assert.equal(hasil.error.code, 'ROUTE_NOT_FOUND');
});

// ==========================================
// DAFTAR ANTREAN
// ==========================================

test('GET /api/queues menghasilkan daftar antrean', async () => {
  const response = await request('/api/queues');
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(hasil.data));
});

test('GET /api/queues dapat memfilter WAITING', async () => {
  const response = await request('/api/queues?status=WAITING');
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.ok(
    hasil.data.every((antrean) => antrean.status === 'WAITING')
  );
});

test('GET /api/queues menolak status tidak dikenal', async () => {
  const response = await request('/api/queues?status=RUSAK');
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'INVALID_STATUS');
});

test('GET /api/queues menolak parameter status berulang', async () => {
  const response = await request(
    '/api/queues?status=WAITING&status=CALLED'
  );
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'INVALID_QUERY');
});

// ==========================================
// MEMBUAT DAN MELIHAT ANTREAN
// ==========================================

test('POST /api/queues membuat antrean baru', async () => {
  const antrean = await buatAntreanApi();

  assert.ok(antrean.id > 0);
  assert.equal(antrean.status, 'WAITING');
});

test('POST /api/queues menghasilkan nomor antrean', async () => {
  const antrean = await buatAntreanApi();

  assert.match(antrean.queueNumber, /^A\d{3,}$/);
});

test('GET /api/queues/:id menampilkan detail antrean', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`);
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.data.id, antrean.id);
});

test('GET /api/queues/:id menolak ID tidak valid', async () => {
  const response = await request('/api/queues/abc');
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'INVALID_ID');
});

test('GET /api/queues/:id menghasilkan 404 jika tidak ditemukan', async () => {
  const response = await request('/api/queues/999999999');
  const hasil = await response.json();

  assert.equal(response.status, 404);
  assert.equal(hasil.error.code, 'QUEUE_NOT_FOUND');
});

// ==========================================
// AUTENTIKASI DAN OTORISASI

test('Endpoint admin menolak permintaan tanpa token', async () => {
  const response = await request('/api/queues/next', {
    method: 'POST',
  });
  const hasil = await response.json();

  assert.equal(response.status, 401);
  assert.equal(hasil.error.code, 'UNAUTHENTICATED');
});

test('Endpoint admin menolak format token yang salah', async () => {
  const response = await request('/api/queues/next', {
    method: 'POST',
    headers: {
      Authorization: 'Basic token-salah',
    },
  });
  const hasil = await response.json();

  assert.equal(response.status, 401);
  assert.equal(hasil.error.code, 'UNAUTHENTICATED');
});

test('Endpoint admin menolak token tidak valid', async () => {
  const response = await request('/api/queues/next', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer token-tidak-valid',
    },
  });
  const hasil = await response.json();

  assert.equal(response.status, 401);
  assert.equal(hasil.error.code, 'INVALID_TOKEN');
});

test('Endpoint admin menolak token kedaluwarsa', async () => {
  const tokenKedaluwarsa = buatToken('ADMIN', '-1s');

  const response = await request('/api/queues/next', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenKedaluwarsa}`,
    },
  });
  const hasil = await response.json();

  assert.equal(response.status, 401);
  assert.equal(hasil.error.code, 'TOKEN_EXPIRED');
});

test('Endpoint admin menolak pengguna bukan ADMIN', async () => {
  const response = await request('/api/queues/next', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tokenPetugas}`,
    },
  });
  const hasil = await response.json();

  assert.equal(response.status, 403);
  assert.equal(hasil.error.code, 'FORBIDDEN');
});
// VALIDASI LOGIN
// ==========================================

test('POST /api/auth/login menolak body kosong', async () => {
  const response = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({}),
  });
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'VALIDATION_ERROR');
});

test('POST /api/auth/login menolak email kosong', async () => {
  const response = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: ' ',
      password: 'password123',
    }),
  });

  assert.equal(response.status, 400);
});

test('POST /api/auth/login menolak password kosong', async () => {
  const response = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'admin@example.com',
      password: ' ',
    }),
  });

  assert.equal(response.status, 400);
});

test('POST /api/auth/login menolak kredensial salah', async () => {
  const response = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: 'akun-tidak-ada@example.com',
      password: 'password-salah',
    }),
  });
  const hasil = await response.json();

  assert.equal(response.status, 401);
  assert.equal(hasil.error.code, 'INVALID_CREDENTIALS');
});

// ==========================================
// PENGUJIAN OPERASI ADMIN
// ==========================================

test('PATCH antrean tanpa token ditolak', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'CALLED' }),
  });

  assert.equal(response.status, 401);
});

test('PATCH antrean menolak status yang tidak dikenal', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'PATCH',
    headers: headerAdmin(),
    body: JSON.stringify({ status: 'RUSAK' }),
  });
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'INVALID_STATUS');
});

test('PATCH antrean menolak body tanpa status', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'PATCH',
    headers: headerAdmin(),
    body: JSON.stringify({}),
  });
  const hasil = await response.json();

  assert.equal(response.status, 400);
  assert.equal(hasil.error.code, 'VALIDATION_ERROR');
});

test('PATCH antrean mengubah WAITING menjadi CALLED', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'PATCH',
    headers: headerAdmin(),
    body: JSON.stringify({ status: 'CALLED' }),
  });
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.data.status, 'CALLED');
});

test('POST complete menyelesaikan antrean CALLED', async () => {
  const antrean = await buatAntreanApi();

  await request(`/api/queues/${antrean.id}`, {
    method: 'PATCH',
    headers: headerAdmin(),
    body: JSON.stringify({ status: 'CALLED' }),
  });

  const response = await request(
    `/api/queues/${antrean.id}/complete`,
    {
      method: 'POST',
      headers: headerAdmin(),
    }
  );
  const hasil = await response.json();

  assert.equal(response.status, 200);
  assert.equal(hasil.data.status, 'COMPLETED');
});

test('POST complete menolak antrean WAITING', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(
    `/api/queues/${antrean.id}/complete`,
    {
      method: 'POST',
      headers: headerAdmin(),
    }
  );
  const hasil = await response.json();

  assert.equal(response.status, 409);
  assert.equal(hasil.error.code, 'INVALID_TRANSITION');
});

test('DELETE antrean menghapus antrean milik pengujian', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'DELETE',
    headers: headerAdmin(),
  });

  assert.equal(response.status, 204);
});

test('DELETE antrean tanpa token ditolak', async () => {
  const antrean = await buatAntreanApi();

  const response = await request(`/api/queues/${antrean.id}`, {
    method: 'DELETE',
  });

  assert.equal(response.status, 401);
});

test('POST next menolak jika antrean CALLED masih ada', async () => {
  const response = await request('/api/queues/next', {
    method: 'POST',
    headers: headerAdmin(),
  });
  const hasil = await response.json();

  assert.equal(response.status, 409);
  assert.equal(hasil.error.code, 'QUEUE_ALREADY_CALLED');
});
