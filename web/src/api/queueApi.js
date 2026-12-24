const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

export class GalatApi extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'GalatApi';
    this.code = code;
  }
}

async function permintaan(alamat, opsi = {}, token = null) {
  let response;

  const headers = {
    'Content-Type': 'application/json',
    ...opsi.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    response = await fetch(API_URL + alamat, {
      ...opsi,
      headers,
    });
  } catch {
    throw new GalatApi(
      'NETWORK_ERROR',
      'Tidak dapat menghubungi server antrean. Periksa koneksi Anda, lalu coba lagi.',
    );
  }

  const isi =
    response.status === 204
      ? null
      : await response.json().catch(() => null);

  if (!response.ok) {
    throw new GalatApi(
      isi?.error?.code ?? 'UNKNOWN_ERROR',
      isi?.error?.message ?? `Permintaan gagal (${response.status}).`,
    );
  }

  return isi?.data;
}

// Autentikasi petugas
export function masukPetugas(email, password) {
  return permintaan('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

// Endpoint publik
export function ambilDaftarAntrean() {
  return permintaan('/queues');
}

export function buatAntrean() {
  return permintaan('/queues', {
    method: 'POST',
  });
}

// Endpoint khusus ADMIN
export function panggilAntreanBerikutnya(token) {
  return permintaan(
    '/queues/next',
    { method: 'POST' },
    token,
  );
}

export function selesaikanAntrean(id, token) {
  return permintaan(
    `/queues/${id}/complete`,
    { method: 'POST' },
    token,
  );
}