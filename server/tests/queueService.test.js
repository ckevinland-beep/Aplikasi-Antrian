import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  connectDatabase,
  closeDatabase,
} from '../src/config/database.js';

import {
  listQueues,
  findQueue,
  createQueue,
  updateQueueStatus,
  deleteQueue,
  callNext,
  completeQueue,
  formatQueueNumber,
  STATUS,
} from '../src/services/queueService.js';

import {
  buatAntreanUji,
  bersihkan,
  bacaBaris,
  kosongkanTabel,
  kembalikanTabel,
} from './helpers.js';

// Persiapan database dan pencadangan data asli.
before(async () => {
  await connectDatabase();
  await kosongkanTabel();
});

// Membersihkan data pengujian sebelum setiap tes.
beforeEach(async () => {
  await bersihkan();
});

// Mengembalikan data asli dan menutup koneksi.
after(async () => {
  try {
    await bersihkan();
    await kembalikanTabel();
  } finally {
    await closeDatabase();
  }
});

test('formatQueueNumber menghasilkan format A001', () => {
  assert.equal(formatQueueNumber(1), 'A001');
  assert.equal(formatQueueNumber(9), 'A009');
  assert.equal(formatQueueNumber(10), 'A010');
  assert.equal(formatQueueNumber(100), 'A100');
});

test('listQueues menghasilkan daftar kosong', async () => {
  const hasil = await listQueues();

  assert.deepEqual(hasil, []);
});

test('listQueues menampilkan seluruh antrean', async () => {
  await buatAntreanUji('WAITING');
  await buatAntreanUji('CALLED');

  const hasil = await listQueues();

  assert.equal(hasil.length, 2);
});

test('listQueues dapat memfilter status', async () => {
  await buatAntreanUji('WAITING');
  await buatAntreanUji('CALLED');
  await buatAntreanUji('WAITING');

  const hasil = await listQueues({
    status: STATUS.WAITING,
  });

  assert.equal(hasil.length, 2);
  assert.ok(
    hasil.every((antrean) => antrean.status === STATUS.WAITING)
  );
});

test('findQueue menemukan antrean berdasarkan ID', async () => {
  const antrean = await buatAntreanUji();

  const hasil = await findQueue(antrean.id);

  assert.equal(hasil.id, antrean.id);
  assert.equal(hasil.queueNumber, antrean.queueNumber);
});

test('findQueue menghasilkan null jika antrean tidak ditemukan', async () => {
  const hasil = await findQueue(999999);

  assert.equal(hasil, null);
});

test('createQueue membuat antrean WAITING', async () => {
  const hasil = await createQueue();

  assert.equal(hasil.ok, true);
  assert.equal(hasil.queue.status, STATUS.WAITING);
  assert.match(hasil.queue.queueNumber, /^A\d{3,}$/);
});

test('updateQueueStatus mengubah WAITING menjadi CALLED', async () => {
  const antrean = await buatAntreanUji();

  const hasil = await updateQueueStatus(
    antrean.id,
    STATUS.CALLED
  );

  assert.equal(hasil.ok, true);
  assert.equal(hasil.queue.status, STATUS.CALLED);
  assert.ok(hasil.queue.calledAt);
});

test('updateQueueStatus mengubah CALLED menjadi COMPLETED', async () => {
  const antrean = await buatAntreanUji('CALLED');

  const hasil = await updateQueueStatus(
    antrean.id,
    STATUS.COMPLETED
  );

  assert.equal(hasil.ok, true);
  assert.equal(hasil.queue.status, STATUS.COMPLETED);
  assert.ok(hasil.queue.completedAt);
});

test('updateQueueStatus menolak transisi tidak sah', async () => {
  const antrean = await buatAntreanUji('WAITING');

  const hasil = await updateQueueStatus(
    antrean.id,
    STATUS.COMPLETED
  );

  assert.equal(hasil.ok, false);
  assert.equal(hasil.code, 'INVALID_TRANSITION');
});

test('updateQueueStatus menolak ID yang tidak ditemukan', async () => {
  const hasil = await updateQueueStatus(
    999999,
    STATUS.CALLED
  );

  assert.equal(hasil.ok, false);
  assert.equal(hasil.code, 'QUEUE_NOT_FOUND');
});

test('deleteQueue menghapus antrean yang tersedia', async () => {
  const antrean = await buatAntreanUji();

  const hasil = await deleteQueue(antrean.id);

  assert.equal(hasil, true);
  assert.equal(await bacaBaris(antrean.id), null);
});

test('deleteQueue menghasilkan false jika ID tidak ditemukan', async () => {
  const hasil = await deleteQueue(999999);

  assert.equal(hasil, false);
});

test('callNext memanggil antrean WAITING paling lama', async () => {
  const pertama = await buatAntreanUji('WAITING', -10);
  await buatAntreanUji('WAITING', 0);

  const hasil = await callNext();

  assert.equal(hasil.ok, true);
  assert.equal(hasil.queue.id, pertama.id);
  assert.equal(hasil.queue.status, STATUS.CALLED);
});

test('callNext menolak jika sudah ada antrean CALLED', async () => {
  await buatAntreanUji('CALLED');
  await buatAntreanUji('WAITING');

  const hasil = await callNext();

  assert.equal(hasil.ok, false);
  assert.equal(hasil.code, 'QUEUE_ALREADY_CALLED');
});

test('callNext menolak jika tidak ada antrean WAITING', async () => {
  const hasil = await callNext();

  assert.equal(hasil.ok, false);
  assert.equal(hasil.code, 'NO_WAITING_QUEUE');
});

test('completeQueue menyelesaikan antrean CALLED', async () => {
  const antrean = await buatAntreanUji('CALLED');

  const hasil = await completeQueue(antrean.id);

  assert.equal(hasil.ok, true);
  assert.equal(hasil.queue.status, STATUS.COMPLETED);
});
