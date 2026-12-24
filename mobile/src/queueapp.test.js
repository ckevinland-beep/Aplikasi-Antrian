import { render, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  STATUS,
  currentCalled,
  waitingQueues,
  findQueue,
  findByNumber,
  berapaDiDepan,
  summary,
} from './queue.js';

import {
  muatNomorSaya,
  simpanNomorSaya,
  KUNCI_NOMOR_SAYA,
} from './storage.js';

import DataState from './components/DataState.js';
import StatusBadge from './components/StatusBadge.js';
import TombolUtama from './components/TombolUtama.js';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

const antrean = [
  { id: 1, queueNumber: 'A001', status: STATUS.COMPLETED },
  { id: 2, queueNumber: 'A002', status: STATUS.WAITING },
  { id: 3, queueNumber: 'A003', status: STATUS.CALLED },
  { id: 4, queueNumber: 'A004', status: STATUS.WAITING },
];

describe('Pengujian logika antrean', () => {
  test('menemukan antrean yang sedang dipanggil', () => {
    expect(currentCalled(antrean).id).toBe(3);
  });

  test('mengembalikan null jika tidak ada antrean dipanggil', () => {
    expect(currentCalled([])).toBeNull();
  });

  test('menyaring antrean dengan status WAITING', () => {
    expect(waitingQueues(antrean).map((item) => item.id)).toEqual([2, 4]);
  });

  test('menemukan antrean berdasarkan ID', () => {
    expect(findQueue(antrean, 2).queueNumber).toBe('A002');
  });

  test('mencari nomor antrean tanpa membedakan huruf besar dan kecil', () => {
    expect(findByNumber(antrean, ' a002 ')?.id).toBe(2);
  });

  test('menghitung posisi antrean yang sedang menunggu', () => {
    expect(berapaDiDepan(antrean, 4)).toBe(1);
    expect(berapaDiDepan(antrean, 3)).toBeNull();
  });

  test('menghitung ringkasan antrean', () => {
    expect(summary(antrean)).toEqual({
      waiting: 2,
      completed: 1,
      total: 4,
    });
  });
});

describe('Pengujian penyimpanan lokal', () => {
  test('memuat nomor antrean yang tersimpan', async () => {
    AsyncStorage.getItem.mockResolvedValue('25');

    await expect(muatNomorSaya()).resolves.toBe(25);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith(KUNCI_NOMOR_SAYA);
  });

  test('mengembalikan null untuk data tidak valid atau kegagalan penyimpanan', async () => {
    AsyncStorage.getItem
      .mockResolvedValueOnce('0')
      .mockRejectedValueOnce(new Error('Storage error'));

    await expect(muatNomorSaya()).resolves.toBeNull();
    await expect(muatNomorSaya()).resolves.toBeNull();
  });

  test('menyimpan nomor antrean sebagai teks', async () => {
    AsyncStorage.setItem.mockResolvedValue(undefined);

    await simpanNomorSaya(25);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      KUNCI_NOMOR_SAYA,
      '25'
    );
  });
});

describe('Pengujian komponen React Native', () => {
  test('menampilkan indikator ketika data sedang dimuat', async () => {
    const { getByText } = await render(
      <DataState status="memuat" />
    );

    expect(getByText(/Memuat antrean/)).toBeTruthy();
  });

  test('menampilkan pesan error dan menjalankan tombol coba lagi', async () => {
    const onMuatUlang = jest.fn();

    const { getByText } = await render(
      <DataState
        status="galat"
        galat={{ message: 'Koneksi gagal' }}
        onMuatUlang={onMuatUlang}
      />
    );

    expect(getByText('Koneksi gagal')).toBeTruthy();

    await fireEvent.press(getByText('Coba lagi'));

    expect(onMuatUlang).toHaveBeenCalledTimes(1);
  });

  test('menampilkan pesan ketika antrean kosong', async () => {
    const { getByText } = await render(
      <DataState
        status="berhasil"
        kosong={true}
        pesanKosong="Belum ada antrean"
      />
    );

    expect(getByText('Belum ada antrean')).toBeTruthy();
  });

  test('menampilkan label status antrean', async () => {
    const { getByText } = await render(
      <StatusBadge status={STATUS.WAITING} />
    );

    expect(getByText('Menunggu')).toBeTruthy();
  });

  test('tombol menjalankan aksi dan tidak aktif ketika dinonaktifkan', async () => {
    const onPress = jest.fn();

    const pertama = await render(
      <TombolUtama label="Ambil Antrean" onPress={onPress} />
    );

    await fireEvent.press(pertama.getByText('Ambil Antrean'));

    expect(onPress).toHaveBeenCalledTimes(1);

    await pertama.unmount();

    const kedua = await render(
      <TombolUtama
        label="Ambil Antrean"
        onPress={onPress}
        mati={true}
      />
    );

    await fireEvent.press(kedua.getByText('Ambil Antrean'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
