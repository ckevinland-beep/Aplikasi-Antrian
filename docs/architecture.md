# Arsitektur QueueApp

## 1. Pendahuluan

QueueApp merupakan aplikasi sistem antrean yang dikembangkan menggunakan teknologi web dan mobile. Aplikasi ini memungkinkan pengunjung mengambil nomor antrean dan memantau status antrean, sedangkan petugas dapat mengelola antrean melalui dashboard.

Pada Week 13, aplikasi dikembangkan dengan integrasi frontend dan backend serta penambahan keamanan menggunakan JSON Web Token (JWT) dan Role-Based Access Control (RBAC).

## 2. Arsitektur Sistem

QueueApp menggunakan arsitektur client-server yang terdiri dari:

1. **Web Client:** aplikasi berbasis React untuk pengunjung dan petugas.
2. **Mobile Client:** aplikasi berbasis React Native dan Expo.
3. **Backend API:** layanan REST API menggunakan Node.js dan Express.
4. **Database:** MySQL untuk menyimpan data pengguna dan antrean.
5. **Authentication:** JWT untuk autentikasi dan pembatasan hak akses.

Alur komunikasi sistem:

```text
Pengunjung / Petugas
        |
        v
Web Client / Mobile Client
        |
        v
     REST API
     (Express)
        |
        +------ Authentication
        |       (JWT)
        |
        +------ Authorization
        |       (Role ADMIN)
        |
        v
     Services
        |
        v
    Repositories
        |
        v
      MySQL
```

## 3. Komponen Aplikasi

### 3.1 Frontend Web

Frontend web dikembangkan menggunakan React dan Vite.

Komponen utama frontend meliputi:

- **HomePage:** halaman utama aplikasi.
- **TakeQueuePage:** halaman untuk mengambil nomor antrean.
- **AdminLoginPage:** halaman login petugas.
- **AdminDashboardPage:** dashboard untuk mengelola antrean.
- **AdminLogin:** komponen formulir login.
- **Layout:** komponen tata letak dan navigasi aplikasi.

Frontend berkomunikasi dengan backend melalui fungsi API pada `web/src/api/queueApi.js`.

### 3.2 Autentikasi Frontend

Autentikasi frontend dikelola melalui custom hook `useAuth.js`.

Fungsinya meliputi:

- Mengirim email dan password ke endpoint login.
- Menerima token JWT dan informasi pengguna.
- Menyimpan sesi login pada localStorage.
- Memeriksa status login ketika aplikasi dibuka.
- Menghapus sesi ketika pengguna melakukan logout.

File `storage.js` mengelola penyimpanan nomor antrean pengunjung serta informasi sesi petugas.

File `useQueue.js` mengelola pengambilan data antrean, pembuatan antrean, pemanggilan antrean berikutnya, dan penyelesaian antrean.

Dashboard petugas hanya dapat diakses oleh pengguna yang sudah login dengan role `ADMIN`.

### 3.3 Backend API

Backend menggunakan Node.js dan Express untuk menyediakan REST API.

Backend bertanggung jawab atas:

- Menerima permintaan dari frontend.
- Memvalidasi input.
- Menjalankan proses bisnis antrean.
- Melakukan autentikasi dan otorisasi.
- Mengakses database MySQL.
- Mengirimkan respons dalam format JSON.

Struktur backend dipisahkan menjadi beberapa bagian:

- **Config:** konfigurasi aplikasi dan koneksi database.
- **Controllers:** menangani permintaan HTTP.
- **Middleware:** validasi input, autentikasi, dan otorisasi.
- **Routes:** mendefinisikan endpoint API.
- **Services:** menjalankan logika bisnis dan autentikasi.

### 3.4 Database

QueueApp menggunakan MySQL sebagai penyimpanan data.

Database digunakan untuk menyimpan:

- Informasi pengguna.
- Password dalam bentuk hash.
- Role pengguna.
- Data antrean.
- Status antrean.

Koneksi database dikelola menggunakan `mysql2` dengan connection pool.

## 4. Integrasi dan Alur Sistem

### 4.1 Pengambilan Antrean

1. Pengunjung membuka halaman antrean.
2. Frontend meminta daftar antrean kepada backend.
3. Pengunjung memilih untuk mengambil nomor antrean.
4. Backend memproses permintaan dan menyimpan data antrean.
5. Frontend menampilkan nomor antrean yang diperoleh.

### 4.2 Login Petugas

1. Petugas membuka halaman login.
2. Petugas memasukkan email dan password.
3. Frontend mengirim data ke `POST /api/auth/login`.
4. Backend mencari pengguna berdasarkan email.
5. Backend memverifikasi password menggunakan bcryptjs.
6. Jika valid, backend menerbitkan JWT.
7. Frontend menyimpan token dan informasi pengguna.
8. Petugas diarahkan ke dashboard apabila memiliki role `ADMIN`.

### 4.3 Pengelolaan Antrean

1. Petugas melakukan login.
2. Frontend mengirim token JWT melalui header Authorization.
3. Middleware `authenticate` memverifikasi token.
4. Middleware `authorize` memeriksa role pengguna.
5. Jika pengguna memiliki role `ADMIN`, permintaan diteruskan ke controller.
6. Backend menjalankan proses pengelolaan antrean.
7. Frontend memperbarui tampilan berdasarkan respons API.

### 4.4 Logout

1. Petugas menekan tombol Keluar.
2. Frontend menghapus token dan informasi pengguna dari localStorage.
3. Status autentikasi diperbarui.
4. Pengguna diarahkan kembali ke halaman login.
5. Dashboard tidak dapat diakses tanpa sesi ADMIN yang valid.

## 5. Autentikasi dan Otorisasi

### 5.1 JSON Web Token

QueueApp menggunakan JSON Web Token untuk membuktikan identitas pengguna setelah login berhasil.

Token diterbitkan oleh backend menggunakan library `jsonwebtoken`.

Konfigurasi JWT meliputi:

- `JWT_SECRET`: secret untuk menandatangani dan memverifikasi token.
- `JWT_EXPIRES_IN`: masa berlaku token, dengan nilai default `8h`.

Secret disimpan melalui environment variable dan tidak dimasukkan ke repository.

### 5.2 Password Hashing

Password pengguna disimpan dalam bentuk hash menggunakan `bcryptjs`.

Saat login, backend membandingkan password yang dimasukkan dengan hash yang tersimpan di database. Password asli tidak disimpan sebagai teks biasa.

### 5.3 Role-Based Access Control

Sistem menggunakan dua role:

| Role | Keterangan |
|---|---|
| ADMIN | Memiliki hak akses untuk mengelola antrean |
| USER | Tidak memiliki hak akses pengelolaan antrean |

Middleware `authenticate.js` memverifikasi token JWT, sedangkan `authorize.js` memeriksa role pengguna.

### 5.4 Perlindungan Endpoint

Endpoint yang memerlukan role ADMIN:

- `POST /api/queues/next`
- `PATCH /api/queues/:id`
- `DELETE /api/queues/:id`
- `POST /api/queues/:id/complete`

Endpoint untuk melihat antrean dan mengambil nomor antrean tetap dapat diakses secara publik.

## 6. Struktur Direktori

```text
queueapp/
├── server/
│   └── src/
│       ├── config/
│       │   ├── database.js
│       │   └── index.js
│       ├── controllers/
│       │   ├── authController.js
│       │   └── queueController.js
│       ├── middleware/
│       │   ├── authenticate.js
│       │   ├── authorize.js
│       │   ├── validateLogin.js
│       │   └── validateQueue.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── queueRoutes.js
│       │   └── index.js
│       ├── services/
│       │   └── authService.js
│       └── apiError.js
├── web/
│   └── src/
│       ├── api/
│       │   └── queueApi.js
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
├── README.md
└── MILESTONE.md
```

## 7. Teknologi yang Digunakan

| Teknologi | Fungsi |
|---|---|
| React | Pengembangan frontend web |
| Vite | Build dan development frontend |
| React Native | Pengembangan aplikasi mobile |
| Expo | Menjalankan dan mengembangkan aplikasi mobile |
| Node.js | Runtime backend |
| Express | REST API |
| MySQL | Database |
| mysql2 | Koneksi backend ke MySQL |
| bcryptjs | Hashing dan verifikasi password |
| jsonwebtoken | Pembuatan dan verifikasi JWT |
| Docker | Menjalankan layanan dalam container |
| Git dan GitHub | Version control dan kolaborasi |

## 8. Penanganan Kesalahan

Backend menggunakan format respons JSON yang konsisten.

Beberapa kode status HTTP yang digunakan:

| Status | Keterangan |
|---|---|
| 200 | Permintaan berhasil |
| 201 | Data berhasil dibuat |
| 204 | Permintaan berhasil tanpa isi respons |
| 400 | Input tidak valid |
| 401 | Belum terautentikasi atau token tidak valid |
| 403 | Tidak memiliki hak akses |
| 404 | Data atau endpoint tidak ditemukan |
| 409 | Konflik dengan kondisi data |
| 500 | Kesalahan internal server |

## 9. Batasan Sistem

QueueApp dikembangkan sebagai proyek praktikum dan masih memiliki beberapa batasan:

- Autentikasi dan pengelolaan sesi frontend menggunakan localStorage.
- Penguatan keamanan untuk lingkungan produksi masih diperlukan.
- Konfigurasi database dan JWT disesuaikan dengan lingkungan pengembangan lokal.
- Integrasi dan pengujian aplikasi mobile perlu dilakukan pada perangkat atau emulator yang sesuai.

## 10. Kesimpulan

Arsitektur QueueApp menggunakan pendekatan client-server dengan pemisahan frontend, backend, dan database. Integrasi REST API memungkinkan aplikasi web dan mobile berkomunikasi dengan backend.

Pada Week 13, sistem telah dilengkapi autentikasi JWT dan otorisasi berbasis role untuk melindungi fitur pengelolaan antrean. Pemisahan komponen juga membantu menjaga struktur aplikasi agar lebih terorganisasi dan mudah dikembangkan.