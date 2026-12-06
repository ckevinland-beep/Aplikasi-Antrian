# QueueApp — Aplikasi Sistem Antrean

QueueApp merupakan aplikasi sistem antrean yang dikembangkan menggunakan React, React Native, Expo, Node.js, Express, dan MySQL. Aplikasi ini dirancang untuk membantu pengunjung mengambil nomor antrean serta membantu petugas mengelola proses pelayanan melalui aplikasi web dan mobile.

## Fitur Utama

- Menampilkan daftar dan status antrean.
- Mengambil nomor antrean secara otomatis.
- Menampilkan nomor antrean milik pengunjung.
- Memanggil antrean berikutnya.
- Menyelesaikan antrean yang sedang dilayani.
- Mengelola data antrean melalui REST API.
- Menyimpan data antrean secara terpusat pada database MySQL.
- Menyimpan ID antrean pengunjung secara lokal menggunakan `localStorage` pada web.
- Menyimpan ID antrean pengunjung menggunakan AsyncStorage pada mobile.
- Menerapkan validasi request dan penanganan error pada backend.
- Mengatur akses lintas origin menggunakan CORS untuk klien web.

**Catatan:** Week 08 merupakan checkpoint Web MVP berbasis frontend. Pada Week 09, backend mulai dikembangkan menggunakan Node.js dan Express. Week 10 melanjutkan pengembangan dengan integrasi database MySQL. Pada Week 11, REST API diselesaikan dan frontend React dihubungkan dengan backend. Pada Week 12, aplikasi mobile dikembangkan menggunakan React Native dan Expo. Kedua aplikasi menggunakan backend REST API dan database MySQL yang sama. Formulir login petugas masih berupa simulasi dan belum menggunakan autentikasi sungguhan.

## Teknologi yang Digunakan

### Frontend Web
- React
- Vite
- JavaScript
- HTML
- CSS
- React Router
- localStorage

### Frontend Mobile
- React Native
- Expo SDK 57
- React Navigation
- AsyncStorage

### Backend
- Node.js
- Express
- MySQL2
- CORS

### Database dan Lingkungan Pengembangan
- MySQL
- Docker
- Docker Compose
- Git dan GitHub

## Endpoint Backend

Base URL API:

`http://localhost:3001/api`

Daftar endpoint:

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/health` | Memeriksa kondisi server. |
| GET | `/api/queues` | Mengambil daftar antrean. |
| POST | `/api/queues` | Membuat antrean baru. |
| GET | `/api/queues/:id` | Mengambil detail antrean. |
| PATCH | `/api/queues/:id` | Memperbarui status antrean. |
| DELETE | `/api/queues/:id` | Menghapus antrean. |
| POST | `/api/queues/next` | Memanggil antrean berikutnya. |
| POST | `/api/queues/:id/complete` | Menyelesaikan antrean. |

Filter daftar antrean dapat menggunakan query parameter:

`GET /api/queues?status=WAITING`

Status antrean yang didukung:
- `WAITING`
- `CALLED`
- `COMPLETED`

Dokumentasi lengkap mengenai request, response, validasi, dan kode error tersedia pada `docs/api.md`.

**Catatan:** Backend menggunakan MySQL untuk menyimpan data antrean. Aplikasi web dan mobile berkomunikasi dengan backend melalui REST API. Login petugas masih berupa simulasi dan autentikasi JWT belum diterapkan.

## Struktur Repository

```text
queueapp/
├── database/
│   ├── schema.sql
│   └── seed.sql
├── docs/
│   ├── api.md
│   ├── architecture.md
│   ├── database.md
│   ├── mobile-dev.md
│   ├── requirements.md
│   └── ui-flow.md
├── mobile/
│   ├── assets/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── queue.js
│   │   ├── storage.js
│   │   ├── theme.js
│   │   └── useQueue.js
│   ├── App.js
│   ├── app.json
│   ├── index.js
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── package-lock.json
├── web/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── queue.js
│   │   └── storage.js
│   └── package.json
├── .env.example
├── .gitignore
├── docker-compose.yml
├── docker-compose.local.yml
├── MILESTONE.md
└── README.md
```

## Menjalankan Proyek

### 1. Persiapan

Pastikan perangkat telah memiliki:
- Git
- Docker
- Docker Compose
- Node.js dan npm

### 2. Clone Repository

```bash
git clone https://github.com/ckevinland-beep/Aplikasi-Antrian.git
cd Aplikasi-Antrian
```

### 3. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`, kemudian sesuaikan konfigurasi database dan origin frontend.

Contoh konfigurasi origin frontend:

```env
WEB_ORIGIN=http://localhost:5173
```

Jangan mengunggah file `.env` yang berisi konfigurasi rahasia ke repository.

### 4. Menjalankan Docker Compose

```bash
docker compose up -d --build
```

### 5. Memeriksa Container

```bash
docker compose ps
```

### 6. Mengakses Aplikasi

- Frontend Web: `http://localhost:5173`
- Backend API: `http://localhost:3001/api`
- Health Check: `http://localhost:3001/api/health`

## Aturan Status Antrean

QueueApp menggunakan tiga status antrean:

| Status | Keterangan |
|---|---|
| WAITING | Antrean sedang menunggu. |
| CALLED | Antrean sedang dipanggil petugas. |
| COMPLETED | Antrean telah selesai dilayani. |

Perpindahan status yang diperbolehkan:

`WAITING → CALLED → COMPLETED`

Perubahan status yang tidak mengikuti urutan tersebut akan ditolak oleh server.

## Status Pengembangan

Pada Week 12, QueueApp telah dikembangkan dengan aplikasi mobile React Native dan Expo yang terhubung ke backend REST API yang sama dengan aplikasi web.

Backend menggunakan Node.js dan Express dengan koneksi database MySQL melalui connection pool. Struktur backend dipisahkan menjadi routes, controllers, services, konfigurasi, dan middleware.

REST API menyediakan endpoint untuk health check serta operasi membaca, membuat, memperbarui, memanggil, menyelesaikan, dan menghapus antrean.

Validasi request dan penanganan error terpusat telah diterapkan. Konfigurasi CORS digunakan untuk mengatur akses dari frontend web berbasis browser. Aplikasi React Native native tidak memerlukan penambahan origin ke konfigurasi CORS.

Database MySQL menjadi penyimpanan utama data antrean. `localStorage` pada web dan AsyncStorage pada mobile digunakan untuk menyimpan ID antrean milik pengunjung agar dapat ditemukan kembali.

Autentikasi dan otorisasi petugas secara sungguhan, termasuk JWT, belum diterapkan dan masih menjadi batasan sistem.

Dokumentasi kontrak API tersedia pada `docs/api.md`, panduan pengembangan mobile pada `docs/mobile-dev.md`, sedangkan penjelasan arsitektur tersedia pada `docs/architecture.md`.

## Dokumentasi

- `README.md`: Informasi umum dan panduan menjalankan proyek.
- `MILESTONE.md`: Catatan perkembangan dan pencapaian setiap minggu.
- `docs/api.md`: Dokumentasi kontrak REST API.
- `docs/mobile-dev.md`: Panduan pengembangan dan pengujian aplikasi mobile.
- `docs/architecture.md`: Dokumentasi arsitektur aplikasi.
- `docs/database.md`: Dokumentasi struktur database.
- `docs/requirements.md`: Dokumentasi kebutuhan sistem.
- `docs/ui-flow.md`: Dokumentasi alur antarmuka pengguna.

## Aplikasi Mobile

QueueApp menyediakan aplikasi mobile untuk pengunjung menggunakan React Native dan Expo SDK 57.

### Fitur Mobile

- Melihat antrean yang sedang dipanggil.
- Melihat jumlah antrean menunggu dan selesai.
- Mengambil nomor antrean baru.
- Melihat status dan posisi antrean sendiri.
- Mencari antrean menggunakan nomor antrean.
- Menyimpan ID antrean secara lokal menggunakan AsyncStorage.

### Menjalankan Aplikasi Mobile

Pastikan backend Docker Compose sudah berjalan. Kemudian buka terminal baru dan jalankan:

```powershell
cd mobile
npm.cmd install
npx.cmd expo start
```

Untuk menjalankan aplikasi pada perangkat fisik, pastikan komputer dan smartphone terhubung ke jaringan Wi-Fi yang sama. Konfigurasikan `EXPO_PUBLIC_API_URL` pada file `.env` mobile agar mengarah ke alamat IP komputer yang menjalankan backend.

Untuk emulator Android, alamat host backend dapat menggunakan `10.0.2.2`.

Jika konfigurasi environment berubah, mulai ulang Expo dengan cache dibersihkan:

```powershell
npx.cmd expo start -c
```

Panduan lebih lengkap mengenai konfigurasi jaringan, Expo Go, emulator, dan native build tersedia pada `docs/mobile-dev.md`.

## Repository

GitHub: https://github.com/ckevinland-beep/Aplikasi-Antrian