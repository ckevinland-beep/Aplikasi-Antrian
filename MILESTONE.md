# QueueApp — Development Milestones

Dokumen ini mencatat tahapan pengembangan proyek QueueApp selama praktikum Web dan Mobile Technology.

## Week 01 — Project Setup
- [x] Membuat repository proyek.
- [x] Menyiapkan struktur dasar aplikasi.
- [x] Menginisialisasi Git.

## Week 02 — HTML Structure
- [x] Membuat struktur halaman menggunakan HTML.
- [x] Menyiapkan komponen dasar antarmuka.

## Week 03 — UI Development
- [x] Mengembangkan tampilan antarmuka menggunakan HTML dan CSS.
- [x] Menyesuaikan layout aplikasi.

## Week 04 — UI Refinement
- [x] Menyempurnakan tampilan antarmuka.
- [x] Mengelola perubahan melalui Git.

## Week 05 — React Fundamentals
- [x] Menyiapkan proyek React.
- [x] Mengembangkan komponen frontend.

## Week 06 — React Components
- [x] Mengembangkan halaman dan komponen aplikasi.
- [x] Menggunakan props dan state.

## Week 07 — React Integration
- [x] Mengintegrasikan React dengan Vite.
- [x] Menyiapkan navigasi halaman.

## Week 08 — Midterm Development
- [x] Melanjutkan pengembangan aplikasi.
- [x] Menyiapkan struktur frontend.

## Week 09 — Express Backend
- [x] Menyiapkan backend menggunakan Express.
- [x] Membuat struktur REST API.

## Week 10 — MySQL Integration
- [x] Menghubungkan backend dengan MySQL.
- [x] Menggunakan connection pool.
- [x] Menyiapkan konfigurasi database.

## Week 11 — REST API
- [x] Mengembangkan endpoint antrean.
- [x] Mengimplementasikan validasi permintaan.
- [x] Menguji endpoint REST API.

## Week 12 — React Native
- [x] Menyiapkan proyek React Native menggunakan Expo.
- [x] Mengembangkan struktur aplikasi mobile.
- [ ] Menyelesaikan pengujian aplikasi pada perangkat atau emulator.

## Week 13 — Integration & Security

### Backend
- [x] Menambahkan autentikasi petugas.
- [x] Mengimplementasikan verifikasi password menggunakan bcryptjs.
- [x] Membuat token JWT.
- [x] Menambahkan middleware authenticate.
- [x] Menambahkan middleware authorize.
- [x] Melindungi endpoint pengelolaan antrean berdasarkan role ADMIN.
- [x] Menguji respons tanpa token (401).
- [x] Menguji penolakan role USER (403).
- [x] Menguji akses menggunakan token ADMIN.

### Frontend Web
- [x] Mengintegrasikan halaman login dengan backend.
- [x] Menyimpan sesi autentikasi.
- [x] Mengimplementasikan pembatasan akses dashboard.
- [x] Mengimplementasikan logout.
- [x] Mengintegrasikan token JWT pada permintaan API yang dilindungi.
- [x] Menguji login dan logout melalui browser.

### Dokumentasi
- [x] Memperbarui README.md.
- [x] Memperbarui dokumentasi API.
- [x] Memperbarui dokumentasi arsitektur.
- [x] Menambahkan dokumentasi keamanan.
- [ ] Melakukan pemeriksaan akhir seluruh dokumentasi.

## Status Pengembangan

QueueApp telah mengimplementasikan frontend web, backend REST API, integrasi MySQL, serta autentikasi dan otorisasi menggunakan JWT dan role pengguna.

Pengembangan berikutnya berfokus pada penyelesaian pengujian aplikasi mobile, pemeriksaan akhir, dan penyelesaian dokumentasi proyek.

## Catatan

Checklist menandai pekerjaan yang telah dilakukan berdasarkan implementasi dan pengujian yang sudah dikerjakan. Pekerjaan yang belum diverifikasi tetap ditandai belum selesai.
## Week 14 - Testing & Performance

### Pencapaian

- Menambahkan pengujian otomatis server menggunakan Node.js Test Runner.
- Menambahkan pengujian web menggunakan Vitest dan React Testing Library.
- Menambahkan pengujian mobile menggunakan Jest, jest-expo, dan React Native Testing Library.
- Mencapai 48 tes server, 19 tes web, dan 15 tes mobile.
- Total 82 pengujian berhasil.
- Mengoptimalkan fungsi `callNext()` menggunakan UNION ALL.
- Mengurangi jumlah query SQL pada alur sukses dari lima menjadi tiga.

### Dokumentasi

- `docs/testing.md`
- `docs/performance.md`

### Status

Pengujian Week 14 berhasil diselesaikan.
