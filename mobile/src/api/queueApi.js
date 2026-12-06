/* Alamat API dari environment Expo.
   localhost pada HP menunjuk ke HP itu sendiri, bukan komputer.
   Untuk emulator Android gunakan 10.0.2.2 sebagai alamat komputer host.
*/
const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3001/api';

/* Fungsi umum untuk mengirim permintaan ke REST API. */
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let pesan = `Permintaan gagal (${response.status}).`;

    try {
      const hasil = await response.json();
      pesan = hasil.message ?? hasil.error?.message ?? pesan;
    } catch {
      // Respons bukan JSON.
    }

    throw new Error(pesan);
  }

  if (response.status === 204) {
    return null;
  }

  const hasil = await response.json();
  return hasil.data;
}

/* Mengambil seluruh daftar antrean. */
export async function ambilDaftarAntrean() {
  return request('/queues');
}

/* Membuat nomor antrean baru melalui server. */
export async function buatAntrean() {
  return request('/queues', {
    method: 'POST',
  });
}

/* Mengambil satu antrean berdasarkan ID. */
export async function ambilAntrean(id) {
  return request(`/queues/${id}`);
}
