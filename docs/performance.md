# Dokumentasi Performance QueueApp

## 1. Tujuan

Optimasi performa dilakukan untuk mengurangi jumlah query database pada proses pemanggilan antrean berikutnya.

Fokus optimasi Week 14 berada pada fungsi `callNext()` di server.

## 2. Kondisi Sebelum Optimasi

Pada alur pemanggilan antrean yang berhasil, implementasi sebelumnya menjalankan lima query SQL:

1. Memeriksa antrean yang sedang dipanggil.
2. Mengambil antrean WAITING paling awal.
3. Memeriksa data antrean sebelum pembaruan status.
4. Memperbarui status antrean.
5. Mengambil kembali data antrean setelah pembaruan.

## 3. Optimasi yang Dilakukan

Pemeriksaan antrean CALLED dan WAITING digabungkan menggunakan `UNION ALL`.

Pembaruan status menggunakan kondisi status sebelumnya pada klausa WHERE untuk membantu mencegah perubahan antrean yang sudah berubah status.

Dengan demikian, alur pemanggilan antrean yang berhasil menjadi tiga query:

1. Mengambil informasi antrean CALLED dan WAITING melalui satu query UNION ALL.
2. Memperbarui status antrean terpilih.
3. Mengambil kembali data antrean yang telah diperbarui.

## 4. Perbandingan Jumlah Query

| Kondisi | Sebelum | Sesudah |
|---|---:|---:|
| Query SQL | 5 | 3 |
| Pengurangan | - | 2 query |
| Persentase pengurangan | - | 40% |

Perhitungan:

(5 - 3) / 5 × 100% = 40%

Angka tersebut merupakan pengurangan jumlah query berdasarkan alur kode, bukan hasil pengukuran waktu respons atau latensi.

## 5. Dampak Optimasi

Optimasi ini memberikan beberapa manfaat:

- Mengurangi jumlah perjalanan query ke database.
- Menggabungkan pemeriksaan dua status antrean.
- Mengurangi operasi pembacaan yang tidak diperlukan.
- Mempertahankan pengujian fungsi pemanggilan antrean.

## 6. Catatan Konsistensi Data

Pembaruan status menggunakan kondisi status sebelumnya dan memeriksa hasil affectedRows.

Pendekatan tersebut membantu menangani kondisi ketika data antrean telah berubah sebelum proses pembaruan dilakukan.

Namun, penggabungan query dan pemeriksaan affectedRows saja belum menjamin serialisasi penuh untuk seluruh skenario pemanggilan antrean secara bersamaan. Penguncian transaksi atau mekanisme konkurensi tambahan perlu dipertimbangkan apabila beban akses meningkat.

## 7. Kesimpulan

Optimasi fungsi `callNext()` berhasil mengurangi jumlah query SQL dari lima menjadi tiga pada alur sukses, atau berkurang sebesar 40%.

Pengujian server juga berhasil dilewati setelah optimasi dilakukan.
