export const STATUS = Object.freeze({
  WAITING: 'WAITING',
  CALLED: 'CALLED',
  COMPLETED: 'COMPLETED',
});

export const LABEL_STATUS = Object.freeze({
  WAITING: 'Menunggu',
  CALLED: 'Dipanggil',
  COMPLETED: 'Selesai',
});

/* Antrean yang sedang dipanggil, atau null. */
export function currentCalled(queues) {
  return queues.find((queue) => queue.status === STATUS.CALLED) ?? null;
}

export function waitingQueues(queues) {
  return queues.filter((queue) => queue.status === STATUS.WAITING);
}

export function findQueue(queues, id) {
  return queues.find((queue) => queue.id === id) ?? null;
}

/* Mencari antrean berdasarkan nomor yang dibaca manusia. */
export function findByNumber(queues, nomor) {
  const dicari = String(nomor).trim().toUpperCase();

  return queues.find(
    (queue) => queue.queueNumber?.toUpperCase() === dicari
  ) ?? null;
}

/* Menghitung jumlah antrean menunggu di depan antrean ini. */
export function berapaDiDepan(queues, id) {
  const menunggu = waitingQueues(queues);
  const posisi = menunggu.findIndex((queue) => queue.id === id);

  return posisi === -1 ? null : posisi;
}

/* Ringkasan jumlah antrean berdasarkan status. */
export function summary(queues) {
  return {
    waiting: queues.filter((queue) => queue.status === STATUS.WAITING).length,
    completed: queues.filter((queue) => queue.status === STATUS.COMPLETED).length,
    total: queues.length,
  };
}
