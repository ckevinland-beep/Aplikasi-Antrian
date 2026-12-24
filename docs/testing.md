# Dokumentasi Pengujian QueueApp

## 1. Tujuan

Pengujian dilakukan untuk memastikan fitur QueueApp berjalan sesuai kebutuhan, mulai dari pengelolaan antrean pada server, tampilan web, hingga aplikasi mobile.

Pengujian mencakup pengujian fungsi, validasi data, penyimpanan lokal, API, dan komponen antarmuka.

## 2. Teknologi Pengujian

| Bagian | Teknologi |
|---|---|
| Server | Node.js Test Runner |
| Web | Vitest, React Testing Library, jsdom |
| Mobile | Jest, jest-expo, React Native Testing Library |
| Database | MySQL |

## 3. Hasil Pengujian

Pengujian Week 14 menghasilkan:

| Bagian | Jumlah Tes | Hasil |
|---|---:|---|
| Server | 48 | Lulus |
| Web | 19 | Lulus |
| Mobile | 15 | Lulus |
| Total | 82 | Lulus |

Seluruh 82 pengujian berhasil dijalankan tanpa kegagalan.

## 4. Pengujian Server

Pengujian server mencakup:
- Pemeriksaan kesehatan API.
- Pengambilan daftar antrean.
- Pembuatan dan pencarian antrean.
- Pembaruan status antrean.
- Pemanggilan antrean berikutnya.
- Penyelesaian dan penghapusan antrean.
- Autentikasi dan otorisasi.
- Validasi input dan penanganan kesalahan.

Perintah:

```bash
docker compose exec server npm test
```

## 5. Pengujian Web

Pengujian web menggunakan Vitest dan React Testing Library.

Cakupan pengujian:
- Format waktu.
- Fungsi pengelolaan antrean.
- Penyimpanan data.
- Komponen kondisi data.
- Status antrean.
- Formulir antrean.

Perintah:

```bash
npm.cmd --prefix ./web test
```

## 6. Pengujian Mobile

Pengujian mobile menggunakan Jest, jest-expo, dan React Native Testing Library.

Cakupan pengujian:
- Pencarian antrean.
- Penyaringan status antrean.
- Perhitungan posisi antrean.
- Ringkasan antrean.
- Penyimpanan nomor antrean menggunakan AsyncStorage.
- Indikator loading dan pesan kesalahan.
- Komponen status dan tombol.

Perintah:

```bash
npm.cmd --prefix ./mobile test
```

## 7. Kesimpulan

Berdasarkan hasil pengujian, seluruh 82 tes pada server, web, dan mobile berhasil dilewati.

Pengujian ini membantu memastikan fungsi utama QueueApp berjalan dengan baik dan mengurangi risiko kesalahan ketika aplikasi dikembangkan lebih lanjut.
