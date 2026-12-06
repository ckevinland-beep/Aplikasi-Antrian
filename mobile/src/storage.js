import AsyncStorage from '@react-native-async-storage/async-storage';

export const KUNCI_NOMOR_SAYA = 'queueapp.nomor-saya.v2';

export async function muatNomorSaya() {
  try {
    const teks = await AsyncStorage.getItem(KUNCI_NOMOR_SAYA);
    const angka = Number(teks);
    return Number.isInteger(angka) && angka > 0 ? angka : null;
  } catch {
    return null;
  }
}

export async function simpanNomorSaya(id) {
  try {
    await AsyncStorage.setItem(KUNCI_NOMOR_SAYA, String(id));
  } catch {
    // failure to save is nonfatal
  }
}
