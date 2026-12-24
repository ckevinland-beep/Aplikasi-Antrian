import { getPool } from '../config/database.js';

export const STATUS = Object.freeze({
  WAITING: 'WAITING',
  CALLED: 'CALLED',
  COMPLETED: 'COMPLETED',
});

export const DAFTAR_STATUS = Object.freeze(Object.values(STATUS));

const TRANSISI_SAH = Object.freeze({
  [STATUS.WAITING]: [STATUS.CALLED],
  [STATUS.CALLED]: [STATUS.COMPLETED],
});

const boleh = (dari, ke) => TRANSISI_SAH[dari]?.includes(ke) ?? false;

function berhasil(queue) {
  return { ok: true, queue };
}

function ditolak(code, message) {
  return { ok: false, code, message };
}

const KOLOM = [
  'id',
  'queue_number AS queueNumber',
  'status',
  'created_at AS createdAt',
  'called_at AS calledAt',
  'completed_at AS completedAt',
].join(', ');

const AWALAN = 'A';
const PANJANG_DIGIT = 3;

export function formatQueueNumber(angka) {
  return AWALAN + String(angka).padStart(PANJANG_DIGIT, '0');
}

export async function listQueues({ status } = {}) {
  const db = getPool();

  let sql = 'SELECT ' + KOLOM + ' FROM queues';
  const params = [];

  if (status) {
    sql += ' WHERE status = ?';
    params.push(status);
  }

  sql += ' ORDER BY created_at ASC';

  const [baris] = await db.execute(sql, params);
  return baris;
}

export async function findQueue(id) {
  const db = getPool();

  const [baris] = await db.execute(
    'SELECT ' + KOLOM + ' FROM queues WHERE id = ?',
    [id]
  );

  return baris[0] ?? null;
}

export async function createQueue() {
  const db = getPool();

  const [hasil] = await db.execute(
    'INSERT INTO queues (status) VALUES (?)',
    [STATUS.WAITING]
  );

  const nomor = formatQueueNumber(hasil.insertId);

  await db.execute(
    'UPDATE queues SET queue_number = ? WHERE id = ?',
    [nomor, hasil.insertId]
  );

  const queue = await findQueue(hasil.insertId);
  return berhasil(queue);
}

const KOLOM_WAKTU = Object.freeze({
  [STATUS.CALLED]: 'called_at',
  [STATUS.COMPLETED]: 'completed_at',
  [STATUS.WAITING]: null,
});

export async function updateQueueStatus(id, status) {
  const db = getPool();
  const target = await findQueue(id);

  if (!target) {
    return ditolak('QUEUE_NOT_FOUND', 'Antrean tidak ditemukan.');
  }

  if (!boleh(target.status, status)) {
    return ditolak(
      'INVALID_TRANSITION',
      'Antrean berstatus ' + target.status +
      ' tidak dapat diubah menjadi ' + status + '.'
    );
  }

  const kolomWaktu = KOLOM_WAKTU[status];

  const sql = kolomWaktu
    ? 'UPDATE queues SET status = ?, ' + kolomWaktu + ' = NOW() WHERE id = ?'
    : 'UPDATE queues SET status = ? WHERE id = ?';

  await db.execute(sql, [status, id]);

  const queue = await findQueue(id);
  return berhasil(queue);
}

export async function callNext() {
  const db = getPool();

  const sql =
    '(SELECT \'CALLED\' AS jenis, ' + KOLOM +
    ' FROM queues WHERE status = ? LIMIT 1) ' +
    'UNION ALL ' +
    '(SELECT \'WAITING\' AS jenis, ' + KOLOM +
    ' FROM queues WHERE status = ? ORDER BY created_at ASC LIMIT 1)';

  const [hasil] = await db.execute(
    sql,
    [STATUS.CALLED, STATUS.WAITING]
  );

  const sedangDipanggil = hasil.find(
    (baris) => baris.jenis === 'CALLED'
  );

  if (sedangDipanggil) {
    return ditolak(
      'QUEUE_ALREADY_CALLED',
      'Antrean ' + sedangDipanggil.queueNumber +
      ' masih dipanggil. Selesaikan lebih dulu.'
    );
  }

  const berikutnya = hasil.find(
    (baris) => baris.jenis === 'WAITING'
  );

  if (!berikutnya) {
    return ditolak(
      'NO_WAITING_QUEUE',
      'Tidak ada antrean yang menunggu.'
    );
  }

  const [update] = await db.execute(
    'UPDATE queues SET status = ?, called_at = NOW() ' +
    'WHERE id = ? AND status = ?',
    [STATUS.CALLED, berikutnya.id, STATUS.WAITING]
  );

  if (update.affectedRows === 0) {
    return ditolak(
      'QUEUE_ALREADY_CALLED',
      'Antrean telah berubah. Silakan coba kembali.'
    );
  }

  const queue = await findQueue(berikutnya.id);
  return berhasil(queue);
}

export async function completeQueue(id) {
  return updateQueueStatus(id, STATUS.COMPLETED);
}

export async function deleteQueue(id) {
  const db = getPool();

  const [hasil] = await db.execute(
    'DELETE FROM queues WHERE id = ?',
    [id]
  );

  return hasil.affectedRows > 0;
}
