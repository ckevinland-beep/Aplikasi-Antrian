import { getPool } from '../src/config/database.js';

let cadanganAntrean = null;

// Membuat antrean khusus pengujian.
export async function buatAntreanUji(
  status = 'WAITING',
  selisihDetik = 0
) {
  const db = getPool();

  const [hasil] = await db.execute(
    `INSERT INTO queues (status, created_at)
     VALUES (?, DATE_ADD(NOW(), INTERVAL ? SECOND))`,
    [status, selisihDetik]
  );

  const nomor = `T${String(hasil.insertId).padStart(3, '0')}`;

  await db.execute(
    'UPDATE queues SET queue_number = ? WHERE id = ?',
    [nomor, hasil.insertId]
  );

  return {
    id: hasil.insertId,
    queueNumber: nomor,
  };
}

// Membersihkan seluruh data sementara selama pengujian.
export async function bersihkan() {
  const db = getPool();
  await db.execute('DELETE FROM queues');
}

// Membaca satu antrean berdasarkan ID.
export async function bacaBaris(id) {
  const db = getPool();

  const [baris] = await db.execute(
    'SELECT * FROM queues WHERE id = ?',
    [id]
  );

  return baris[0] ?? null;
}

// Mencadangkan seluruh antrean, lalu mengosongkan tabel.
export async function kosongkanTabel() {
  const db = getPool();

  if (cadanganAntrean !== null) {
    throw new Error('Cadangan antrean masih tersedia.');
  }

  const [baris] = await db.execute(
    'SELECT * FROM queues ORDER BY id'
  );

  cadanganAntrean = baris;

  await db.execute('DELETE FROM queues');
}

// Mengembalikan seluruh antrean dari cadangan.
export async function kembalikanTabel() {
  if (cadanganAntrean === null) {
    return;
  }

  const db = getPool();
  const cadangan = cadanganAntrean;

  await db.execute('DELETE FROM queues');

  try {
    for (const antrean of cadangan) {
      await db.execute(
        `INSERT INTO queues
          (id, queue_number, status, created_at, called_at, completed_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          antrean.id,
          antrean.queue_number,
          antrean.status,
          antrean.created_at,
          antrean.called_at,
          antrean.completed_at,
        ]
      );
    }

    cadanganAntrean = null;
  } catch (galat) {
    throw new Error(
      `Gagal mengembalikan data antrean: ${galat.message}`
    );
  }
}
