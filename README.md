# QueueApp — Aplikasi Sistem Antrean

QueueApp merupakan aplikasi sistem antrean yang dikembangkan sebagai proyek praktikum Web dan Mobile Technology. Aplikasi ini dirancang untuk membantu pengunjung mengambil nomor antrean serta membantu petugas mengelola proses pelayanan melalui aplikasi web dan mobile.

Proyek ini menggunakan React, React Native, Expo, Node.js, Express, dan MySQL. Pada pengembangan Week 13, sistem juga dilengkapi autentikasi menggunakan JSON Web Token (JWT) dan pembatasan hak akses berdasarkan peran pengguna.

## Fitur Utama

### Pengunjung
- Melihat daftar antrean.
- Mengambil nomor antrean.
- Melihat status antrean.
- Mengetahui nomor antrean yang sedang dilayani.

### Petugas
- Login menggunakan email dan password.
- Melihat daftar antrean.
- Memanggil antrean berikutnya.
- Menyelesaikan antrean.
- Logout dari sistem.

### Keamanan
- Autentikasi menggunakan JWT.
- Password diverifikasi menggunakan bcryptjs.
- Pembatasan akses berdasarkan role pengguna.
- Endpoint pengelolaan antrean dilindungi middleware autentikasi dan otorisasi.
- Penanganan token tidak valid dan kedaluwarsa.

## Teknologi yang Digunakan

| Bagian | Teknologi |
|---|---|
| Frontend Web | React dan Vite |
| Frontend Mobile | React Native dan Expo |
| Backend | Node.js dan Express |
| Database | MySQL |
| Database Driver | mysql2 |
| Authentication | JSON Web Token |
| Password Hashing | bcryptjs |
| Container | Docker dan Docker Compose |
| Version Control | Git dan GitHub |

## Struktur Proyek

```text
queueapp/
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       │   ├── authenticate.js
│       │   ├── authorize.js
│       │   └── validateLogin.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── queueRoutes.js
│       │   └── index.js
│       └── services/
│           └── authService.js
├── web/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── storage.js
│       ├── useAuth.js
│       └── useQueue.js
├── mobile/
├── docs/
│   ├── api.md
│   ├── architecture.md
│   └── security.md
├── docker-compose.yml
├── .env.example
├── .gitignore
├── MILESTONE.md
├── CLAUDE.md
└── README.md
```

## Persyaratan Sistem

Pastikan perangkat telah memiliki:
- Node.js dan npm.
- Docker Desktop.
- Git.
- Browser modern.

## Instalasi dan Menjalankan Proyek

### 1. Clone Repository

```bash
git clone https://github.com/ckevinland-beep/queueapp.git
cd queueapp
```

### 2. Konfigurasi Environment

Salin file `.env.example` menjadi `.env`.

Pada Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Sesuaikan konfigurasi database dan environment pada file `.env`.

Pastikan `JWT_SECRET` diisi dengan secret yang kuat dan tidak menggunakan nilai contoh. Jangan membagikan file `.env` atau memasukkan secret ke repository.

### 3. Menjalankan Docker

```bash
docker compose up -d --build
```

Periksa status container:

```bash
docker compose ps
```

Periksa log server:

```bash
docker compose logs server
```

### 4. Mengakses Aplikasi

| Layanan | Alamat |
|---|---|
| Web | http://localhost:5173 |
| API | http://localhost:3001/api |
| Health Check | http://localhost:3001/api/health |

Jika Vite menggunakan port alternatif, gunakan alamat lokal yang ditampilkan pada terminal.

## Autentikasi dan Hak Akses

Sistem menggunakan JWT untuk mengelola sesi login petugas.

Endpoint login:

```http
POST /api/auth/login
Content-Type: application/json
```

Contoh request:

```json
{
  "email": "admin@queueapp.test",
  "password": "admin123"
}
```

Login berhasil akan menghasilkan token dan informasi pengguna.

Sistem memiliki dua peran:

| Role | Hak Akses |
|---|---|
| ADMIN | Mengelola antrean dan mengakses dashboard petugas |
| USER | Tidak memiliki akses ke fitur pengelolaan antrean |

Endpoint pengelolaan antrean memerlukan token dengan role ADMIN.

## Daftar Endpoint API

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/health` | Publik |
| POST | `/api/auth/login` | Publik |
| GET | `/api/queues` | Publik |
| POST | `/api/queues` | Publik |
| GET | `/api/queues/:id` | Publik |
| POST | `/api/queues/next` | ADMIN |
| PATCH | `/api/queues/:id` | ADMIN |
| DELETE | `/api/queues/:id` | ADMIN |
| POST | `/api/queues/:id/complete` | ADMIN |

Endpoint yang memerlukan autentikasi menggunakan header:

```http
Authorization: Bearer <token>
```

Dokumentasi API lebih lengkap tersedia pada `docs/api.md`.

## Akun Pengujian

Akun berikut digunakan untuk pengujian autentikasi pada lingkungan praktikum:

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@queueapp.test | admin123 |
| USER | petugas@queueapp.test | petugas123 |

**Catatan:** Akun tersebut hanya untuk pengujian lokal, bukan untuk penggunaan produksi.

## Pengujian

Pengujian Week 13 mencakup:

- Login dengan kredensial ADMIN yang benar.
- Penolakan login dengan password salah.
- Penolakan akses dashboard untuk pengguna non-ADMIN.
- Pengalihan ke halaman login ketika dashboard diakses tanpa sesi.
- Penghapusan sesi ketika logout.
- Penolakan permintaan API tanpa token (401).
- Penolakan permintaan API dengan role yang tidak sesuai (403).
- Keberhasilan akses endpoint terlindungi menggunakan token ADMIN.

## Dokumentasi

Dokumentasi tambahan tersedia pada folder `docs/`:

- `docs/api.md` — dokumentasi endpoint API.
- `docs/architecture.md` — penjelasan arsitektur aplikasi.
- `docs/security.md` — penjelasan autentikasi, otorisasi, dan keamanan aplikasi.

## Pengembangan

QueueApp dikembangkan secara bertahap melalui beberapa minggu praktikum, meliputi:

- Pengembangan struktur dasar aplikasi.
- Pembuatan antarmuka HTML dan CSS.
- Integrasi React.
- Pengembangan backend menggunakan Express.
- Integrasi database MySQL.
- Pengembangan REST API.
- Integrasi aplikasi mobile menggunakan React Native dan Expo.
- Integrasi frontend dan backend.
- Implementasi autentikasi JWT dan otorisasi berbasis role.

## Catatan Keamanan

QueueApp merupakan proyek pembelajaran dan masih memerlukan penguatan keamanan sebelum digunakan pada lingkungan produksi.

Beberapa hal yang perlu diperhatikan:
- Gunakan secret JWT yang kuat dan rahasia.
- Gunakan HTTPS pada lingkungan produksi.
- Terapkan penyimpanan token yang lebih aman, seperti cookie HttpOnly, Secure, dan SameSite sesuai kebutuhan.
- Jangan menggunakan akun pengujian untuk penggunaan nyata.
- Jangan menyimpan kredensial atau secret di repository.

## Pengujian Week 14

QueueApp memiliki pengujian otomatis pada tiga bagian aplikasi:

- Server: 48 tes.
- Web: 19 tes.
- Mobile: 15 tes.

Total terdapat 82 pengujian yang berhasil dilewati.

### Menjalankan Pengujian

Server:

```bash
docker compose exec server npm test
```

Web:

```bash
npm.cmd --prefix ./web test
```

Mobile:

```bash
npm.cmd --prefix ./mobile test
```

Dokumentasi:
- [Dokumentasi Pengujian](./docs/testing.md)
- [Dokumentasi Performance](./docs/performance.md)
