# Dokumentasi Keamanan QueueApp

## 1. Tujuan Keamanan

QueueApp menerapkan autentikasi dan otorisasi untuk melindungi fitur pengelolaan antrean yang hanya boleh digunakan oleh petugas dengan peran ADMIN.

Keamanan diterapkan pada sisi backend dan frontend.

## 2. Autentikasi Pengguna

Autentikasi menggunakan JSON Web Token (JWT).

Proses login dilakukan melalui endpoint:

`POST /api/auth/login`

Pengguna mengirimkan email dan password. Backend memeriksa kredensial terhadap data pengguna di database.

Jika kredensial benar, backend menerbitkan JWT yang digunakan untuk mengakses fitur petugas.

Jika kredensial salah, sistem memberikan pesan umum:

`Email atau password tidak valid.`

Pesan tersebut digunakan untuk menghindari pengungkapan informasi mengenai akun yang terdaftar.

## 3. Perlindungan Password

Password pengguna disimpan dalam bentuk hash menggunakan library `bcryptjs`.

Backend membandingkan password yang dikirimkan dengan hash yang tersimpan menggunakan `bcrypt.compare()`.

Password asli tidak disimpan dalam database.

## 4. JSON Web Token

JWT digunakan sebagai bukti autentikasi pengguna.

Token memuat informasi identitas pengguna dan peran pengguna.

Konfigurasi token meliputi:

- Secret key disimpan melalui environment variable `JWT_SECRET`.
- Masa berlaku token dikonfigurasi melalui `JWT_EXPIRES_IN`.
- Masa berlaku default adalah 8 jam.
- Token diverifikasi menggunakan `jsonwebtoken`.

Secret key tidak boleh dimasukkan ke repository publik atau dibagikan kepada pihak lain.

## 5. Otorisasi Berbasis Peran

QueueApp menggunakan Role-Based Access Control (RBAC).

Peran yang digunakan:

- `ADMIN`: memiliki hak untuk mengelola antrean.
- `USER`: tidak memiliki hak untuk menjalankan operasi khusus ADMIN.

Middleware `authenticate.js` memverifikasi JWT dan mengidentifikasi pengguna.

Middleware `authorize.js` memeriksa apakah peran pengguna sesuai dengan hak akses endpoint.

Pemeriksaan otorisasi tetap dilakukan di backend. Pembatasan tampilan pada frontend bukan pengganti keamanan backend.

## 6. Perlindungan Endpoint

### Endpoint publik

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/auth/login` | Login pengguna |
| GET | `/api/queues` | Melihat daftar antrean |
| POST | `/api/queues` | Membuat antrean |
| GET | `/api/queues/:id` | Melihat detail antrean |

### Endpoint khusus ADMIN

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/queues/next` | Memanggil antrean berikutnya |
| PATCH | `/api/queues/:id` | Memperbarui antrean |
| DELETE | `/api/queues/:id` | Menghapus antrean |
| POST | `/api/queues/:id/complete` | Menyelesaikan antrean |

Endpoint khusus ADMIN membutuhkan JWT yang valid dan role `ADMIN`.

## 7. Penanganan Kesalahan Autentikasi

Sistem menggunakan beberapa kode respons:

- `401 UNAUTHENTICATED`: token tidak tersedia atau format autentikasi tidak benar.
- `401 INVALID_TOKEN`: token tidak valid.
- `401 TOKEN_EXPIRED`: masa berlaku token telah berakhir.
- `401 INVALID_CREDENTIALS`: email atau password salah.
- `403 FORBIDDEN`: pengguna tidak memiliki hak akses.

Frontend menghapus sesi dan mengarahkan pengguna kembali ke halaman login ketika token tidak valid atau kedaluwarsa.

## 8. Penyimpanan Sesi Frontend

Frontend menyimpan token dan informasi pengguna menggunakan browser `localStorage`.

Kunci penyimpanan yang digunakan:

- `queueapp.token.v1`
- `queueapp.petugas.v1`

Saat logout, token dan informasi pengguna dihapus dari penyimpanan browser.

Penyimpanan token di localStorage memiliki risiko apabila terjadi serangan Cross-Site Scripting (XSS). Untuk penerapan produksi, penggunaan cookie `HttpOnly`, `Secure`, dan `SameSite` dapat dipertimbangkan dengan penyesuaian mekanisme autentikasi.

## 9. Konfigurasi Lingkungan

Konfigurasi sensitif disimpan dalam file `.env`.

Variabel yang digunakan antara lain:

- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

File `.env` tidak boleh dimasukkan ke repository.

Untuk lingkungan produksi, koneksi database harus menggunakan konfigurasi keamanan jaringan yang sesuai, termasuk TLS jika diperlukan.

Opsi `allowPublicKeyRetrieval` yang digunakan pada koneksi database lokal perlu ditinjau kembali sebelum penerapan produksi.

## 10. Hasil Pengujian Keamanan

Pengujian dilakukan terhadap autentikasi, otorisasi, dan akses halaman frontend.

| Skenario | Hasil yang diharapkan | Status |
|---|---|---|
| Login ADMIN dengan kredensial benar | Login berhasil | Berhasil |
| Login dengan password salah | Ditolak | Berhasil |
| Login menggunakan akun USER | Tidak dapat mengakses dashboard ADMIN | Berhasil |
| Akses dashboard tanpa login | Dialihkan ke login | Berhasil |
| Logout | Sesi dihapus | Berhasil |
| Akses dashboard setelah logout | Ditolak | Berhasil |
| Request tanpa token ke endpoint ADMIN | HTTP 401 | Berhasil |
| Request dengan token USER ke endpoint ADMIN | HTTP 403 | Berhasil |
| Request dengan token ADMIN ke endpoint ADMIN | Diizinkan | Berhasil |

## 11. Kesimpulan

QueueApp telah menerapkan autentikasi berbasis JWT, penyimpanan password dalam bentuk hash, serta otorisasi berbasis peran ADMIN.

Pengujian menunjukkan bahwa fitur pengelolaan antrean terlindungi dari akses tanpa autentikasi dan pengguna tanpa hak akses yang sesuai.
