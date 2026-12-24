import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { formatJam, isoUntukAtribut } from './format.js';
import {
  STATUS,
  currentCalled,
  nextInLine,
  waitingQueues,
  myQueue,
  findQueue,
  summary,
} from './queue.js';
import {
  KUNCI_NOMOR_SAYA,
  KUNCI_TOKEN,
  KUNCI_PETUGAS,
  muatNomorSaya,
  simpanNomorSaya,
  muatSesi,
  simpanSesi,
  hapusSesi,
} from './storage.js';

import DataState from './components/DataState.jsx';
import QueueStatus from './components/QueueStatus.jsx';
import QueueForm from './components/QueueForm.jsx';

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  localStorage.clear();
});

const dataAntrean = [
  { id: 1, queueNumber: 'A001', status: STATUS.COMPLETED },
  { id: 2, queueNumber: 'A002', status: STATUS.CALLED },
  { id: 3, queueNumber: 'A003', status: STATUS.WAITING },
  { id: 4, queueNumber: 'A004', status: STATUS.WAITING },
];

describe('Pengujian format waktu', () => {
  it('mengembalikan tanda strip jika waktu kosong', () => {
    expect(formatJam(null)).toBe(String.fromCharCode(0x2014));
  });

  it('menghasilkan format jam dan menit lokal Indonesia', () => {
    expect(formatJam('2026-12-24T09:15:00+07:00')).toMatch(/\d{2}\.\d{2}/);
    expect(isoUntukAtribut('2026-12-24T09:15:00+07:00')).toBe(
      '2026-12-24T09:15:00+07:00',
    );
  });
});

describe('Pengujian fungsi antrean', () => {
  it('menemukan antrean yang sedang dipanggil', () => {
    expect(currentCalled(dataAntrean).queueNumber).toBe('A002');
  });

  it('menemukan antrean menunggu paling awal', () => {
    expect(nextInLine(dataAntrean).queueNumber).toBe('A003');
  });

  it('mengambil seluruh antrean berstatus WAITING', () => {
    expect(waitingQueues(dataAntrean)).toHaveLength(2);
  });

  it('menemukan antrean milik pengguna berdasarkan ID', () => {
    expect(myQueue({ queues: dataAntrean, myQueueId: 3 }).queueNumber).toBe('A003');
  });

  it('mencari antrean berdasarkan ID', () => {
    expect(findQueue(dataAntrean, 4).queueNumber).toBe('A004');
  });

  it('menghitung ringkasan jumlah antrean', () => {
    expect(summary(dataAntrean)).toEqual({
      waiting: 2,
      called: 1,
      completed: 1,
      total: 4,
    });
  });

  it('mengembalikan null jika antrean tidak ditemukan', () => {
    expect(currentCalled([])).toBeNull();
    expect(myQueue({ queues: dataAntrean, myQueueId: 99 })).toBeNull();
    expect(findQueue(dataAntrean, 99)).toBeNull();
  });
});

describe('Pengujian penyimpanan browser', () => {
  it('membaca nomor antrean yang tersimpan', () => {
    localStorage.setItem(KUNCI_NOMOR_SAYA, '12');
    expect(muatNomorSaya()).toBe(12);
  });

  it('mengabaikan nomor antrean yang tidak valid', () => {
    localStorage.setItem(KUNCI_NOMOR_SAYA, '"teks"');
    expect(muatNomorSaya()).toBeNull();
  });

  it('membaca sesi petugas yang valid', () => {
    const user = { id: 1, role: 'ADMIN' };
    localStorage.setItem(KUNCI_TOKEN, 'token-uji');
    localStorage.setItem(KUNCI_PETUGAS, JSON.stringify(user));

    expect(muatSesi()).toEqual({ token: 'token-uji', user });
  });

  it('menyimpan dan menghapus sesi petugas', () => {
    const user = { id: 2, role: 'PETUGAS' };

    simpanSesi('token-baru', user);
    expect(muatSesi()).toEqual({ token: 'token-baru', user });

    hapusSesi();
    expect(muatSesi()).toBeNull();
  });
});

describe('Pengujian komponen React', () => {
  it('menampilkan keadaan memuat pada DataState', () => {
    render(<DataState status="memuat" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('menampilkan pesan kesalahan dan tombol coba lagi', () => {
    const onCobaLagi = vi.fn();

    render(
      <DataState
        status="galat"
        galat={{ message: 'Koneksi gagal' }}
        onCobaLagi={onCobaLagi}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Koneksi gagal');
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(onCobaLagi).toHaveBeenCalledTimes(1);
  });

  it('menampilkan isi komponen saat data siap', () => {
    render(
      <DataState status="siap">
        <p>Data berhasil dimuat</p>
      </DataState>,
    );

    expect(screen.getByText('Data berhasil dimuat')).toBeInTheDocument();
  });

  it('menampilkan nomor dan status antrean pengguna', () => {
    render(
      <QueueStatus
        antrean={{ queueNumber: 'A010', status: STATUS.WAITING }}
      />,
    );

    expect(screen.getByText('A010')).toBeInTheDocument();
    expect(screen.getByText(/WAITING/)).toBeInTheDocument();
  });

  it('menjalankan aksi saat formulir antrean dikirim', () => {
    const onAmbil = vi.fn();

    render(<QueueForm onAmbil={onAmbil} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ambil Nomor Antrean' }));
    expect(onAmbil).toHaveBeenCalledTimes(1);
  });

  it('menonaktifkan tombol ketika proses sedang berlangsung', () => {
    render(<QueueForm onAmbil={vi.fn()} sibuk={true} />);

    expect(screen.getByRole('button', { name: 'Memproses...' })).toBeDisabled();
  });
});
