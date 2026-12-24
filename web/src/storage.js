export const KUNCI_NOMOR_SAYA = 'queueapp.nomor-saya.v2';
export const KUNCI_TOKEN = 'queueapp.token.v1';
export const KUNCI_PETUGAS = 'queueapp.petugas.v1';

export function muatNomorSaya() {
  try {
    const teks = localStorage.getItem(KUNCI_NOMOR_SAYA);
    if (!teks) return null;

    const id = JSON.parse(teks);
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}

export function simpanNomorSaya(id) {
  try {
    localStorage.setItem(KUNCI_NOMOR_SAYA, JSON.stringify(id));
  } catch {
    // Penyimpanan nomor antrean tidak tersedia.
  }
}

export function muatSesi() {
  try {
    const token = localStorage.getItem(KUNCI_TOKEN);
    const teksPetugas = localStorage.getItem(KUNCI_PETUGAS);

    if (!token || !teksPetugas) return null;

    const user = JSON.parse(teksPetugas);

    if (!user || typeof user !== 'object' || !user.id || !user.role) {
      return null;
    }

    return { token, user };
  } catch {
    return null;
  }
}

export function simpanSesi(token, user) {
  try {
    localStorage.setItem(KUNCI_TOKEN, token);
    localStorage.setItem(KUNCI_PETUGAS, JSON.stringify(user));
  } catch {
    hapusSesi();
    throw new Error('Sesi login tidak dapat disimpan di browser.');
  }
}

export function hapusSesi() {
  try {
    localStorage.removeItem(KUNCI_TOKEN);
    localStorage.removeItem(KUNCI_PETUGAS);
  } catch {
    // Penyimpanan browser tidak tersedia.
  }
}