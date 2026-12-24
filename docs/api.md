
# QueueApp REST API

Dokumentasi kontrak REST API QueueApp — Minggu 13: Integration & Security.

## 1. Informasi Umum

- **Base URL:** `http://localhost:3001/api`
- **Format komunikasi:** JSON
- **Content-Type:** `application/json`
- **CORS:** Origin klien web berbasis browser diatur melalui variabel lingkungan `WEB_ORIGIN`. Aplikasi React Native native tidak memerlukan penambahan origin ke konfigurasi CORS.
- **Autentikasi:** JSON Web Token (JWT).
- **Otorisasi:** Role-Based Access Control (RBAC).

Seluruh endpoint API menggunakan prefix `/api`.

### 1.1 Header Autentikasi

Endpoint khusus ADMIN membutuhkan header:

`Authorization: Bearer <token>`

Token diperoleh melalui endpoint login.

Endpoint publik tidak membutuhkan token.

## 2. Format Respons

### Respons Sukses

Seluruh respons sukses yang memiliki data menggunakan properti `data`.

Contoh:

```json
{
  "data": {
    "id": 1,
    "queueNumber": "A001",
    "status": "WAITING",
    "createdAt": "2026-11-28T07:00:00.000Z",
    "calledAt": null,
    "completedAt": null
  }
}
```

### Respons Error

Respons error menggunakan properti `error` yang berisi kode dan pesan kesalahan.

Contoh:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email atau password tidak valid."
  }
}
```

Pada lingkungan development, respons error yang tidak terduga dapat menyertakan properti `detail`.

## 3. Autentikasi dan Otorisasi

### 3.1 Login Pengguna

**Method:** POST

**Endpoint:** `/api/auth/login`

Digunakan untuk melakukan autentikasi pengguna.

Request body:

```json
{
  "email": "admin@queueapp.test",
  "password": "admin123"
}
```

**Respons sukses:** `200 OK`

Contoh respons:

```json
{
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Admin QueueApp",
      "email": "admin@queueapp.test",
      "role": "ADMIN"
    }
  }
}
```

Password diverifikasi menggunakan hash bcrypt yang tersimpan di database.

Jika autentikasi berhasil, server menerbitkan JWT yang digunakan untuk mengakses endpoint khusus ADMIN.

Kemungkinan kode error:

- `400 Bad Request`: Data login tidak valid.
- `401 Unauthorized`: Email atau password tidak valid.

### 3.2 Peran Pengguna

QueueApp menggunakan dua peran:

| Role | Hak akses |
|---|---|
| ADMIN | Mengakses dashboard dan mengelola antrean. |
| USER | Mengakses fitur publik, tanpa hak pengelolaan ADMIN. |

### 3.3 Masa Berlaku Token

JWT menggunakan secret yang disimpan dalam environment variable `JWT_SECRET`.

Masa berlaku token diatur melalui `JWT_EXPIRES_IN`, dengan nilai default `8h`.

Jika token tidak valid atau kedaluwarsa, server mengembalikan respons HTTP `401 Unauthorized`.

## 4. Status Antrean

QueueApp menggunakan tiga status antrean:

| Status | Keterangan |
|---|---|
| WAITING | Antrean sedang menunggu. |
| CALLED | Antrean sedang dipanggil petugas. |
| COMPLETED | Antrean telah selesai dilayani. |

Perpindahan status yang diperbolehkan:

`WAITING → CALLED → COMPLETED`

Perubahan status yang tidak mengikuti aturan tersebut akan ditolak oleh server.

## 5. Daftar Endpoint API

### 5.1 Health Check

**Method:** GET

**Endpoint:** `/api/health`

Digunakan untuk memeriksa kondisi server API.

**Akses:** Publik.

**Respons sukses:** `200 OK`.

### 5.2 Mendapatkan Daftar Antrean

**Method:** GET

**Endpoint:** `/api/queues`

Digunakan untuk mengambil seluruh data antrean.

**Akses:** Publik.

Parameter query opsional:

| Parameter | Keterangan |
|---|---|
| status | Memfilter antrean berdasarkan status. |

Contoh:

`GET /api/queues?status=WAITING`

**Respons sukses:** `200 OK`.

### 5.3 Membuat Antrean Baru

**Method:** POST

**Endpoint:** `/api/queues`

Digunakan untuk membuat nomor antrean baru.

**Akses:** Publik.

Nomor antrean dibuat secara otomatis oleh server dengan status awal `WAITING`.

Request body tidak diperlukan.

**Respons sukses:** `201 Created`.

### 5.4 Mendapatkan Detail Antrean

**Method:** GET

**Endpoint:** `/api/queues/:id`

Digunakan untuk mengambil detail antrean berdasarkan ID.

**Akses:** Publik.

Contoh:

`GET /api/queues/1`

**Respons sukses:** `200 OK`.

Jika antrean tidak ditemukan, server mengembalikan `404 Not Found`.

### 5.5 Memperbarui Status Antrean

**Method:** PATCH

**Endpoint:** `/api/queues/:id`

Digunakan untuk memperbarui status antrean.

**Akses:** ADMIN.

Header:

`Authorization: Bearer <JWT_TOKEN>`

Request body:

```json
{
  "status": "CALLED"
}
```

Status harus berupa salah satu dari `WAITING`, `CALLED`, atau `COMPLETED`, serta mengikuti aturan perpindahan status.

**Respons sukses:** `200 OK`.

Kemungkinan kode error:

- `400 Bad Request`: Request tidak valid.
- `401 Unauthorized`: Token tidak tersedia atau tidak valid.
- `403 Forbidden`: Pengguna bukan ADMIN.
- `404 Not Found`: Antrean tidak ditemukan.
- `409 Conflict`: Perubahan status tidak diperbolehkan.

### 5.6 Menghapus Antrean

**Method:** DELETE

**Endpoint:** `/api/queues/:id`

Digunakan untuk menghapus antrean berdasarkan ID.

**Akses:** ADMIN.

Header:

`Authorization: Bearer <JWT_TOKEN>`

**Respons sukses:** `204 No Content`.

Jika antrean tidak ditemukan, server mengembalikan `404 Not Found`.

### 5.7 Memanggil Antrean Berikutnya

**Method:** POST

**Endpoint:** `/api/queues/next`

Digunakan untuk memanggil antrean berstatus `WAITING` yang paling awal dibuat.

**Akses:** ADMIN.

Header:

`Authorization: Bearer <JWT_TOKEN>`

Request body tidak diperlukan.

**Respons sukses:** `200 OK`.

Antrean yang berhasil dipanggil akan berubah menjadi `CALLED`.

Kemungkinan kode error:

- `401 Unauthorized`: Token tidak tersedia atau tidak valid.
- `403 Forbidden`: Pengguna bukan ADMIN.
- `409 Conflict`: Masih terdapat antrean yang sedang dipanggil atau tidak ada antrean menunggu.

### 5.8 Menyelesaikan Antrean

**Method:** POST

**Endpoint:** `/api/queues/:id/complete`

Digunakan untuk menyelesaikan antrean berdasarkan ID.

**Akses:** ADMIN.

Header:

`Authorization: Bearer <JWT_TOKEN>`

Request body tidak diperlukan.

**Respons sukses:** `200 OK`.

Status antrean akan berubah menjadi `COMPLETED`.

Kemungkinan kode error:

- `401 Unauthorized`: Token tidak tersedia atau tidak valid.
- `403 Forbidden`: Pengguna bukan ADMIN.
- `404 Not Found`: Antrean tidak ditemukan.
- `409 Conflict`: Status antrean tidak memungkinkan untuk diselesaikan.

## 6. Kode HTTP

| Kode HTTP | Keterangan |
|---|---|
| 200 | Request berhasil diproses. |
| 201 | Antrean berhasil dibuat. |
| 204 | Antrean berhasil dihapus tanpa response body. |
| 400 | Request tidak valid. |
| 401 | Autentikasi gagal atau token tidak valid. |
| 403 | Pengguna tidak memiliki hak akses. |
| 404 | Endpoint atau antrean tidak ditemukan. |
| 409 | Terjadi konflik aturan bisnis. |
| 500 | Terjadi kesalahan internal server. |

## 7. Validasi dan Aturan Bisnis

API QueueApp menerapkan aturan berikut:

1. ID antrean harus berupa bilangan bulat positif.
2. Filter status hanya menerima nilai status yang sah.
3. Field `status` wajib disertakan pada request PATCH.
4. Status antrean mengikuti alur `WAITING → CALLED → COMPLETED`.
5. Hanya satu antrean yang dapat berstatus `CALLED` pada satu waktu melalui mekanisme pemanggilan berikutnya.
6. Nomor antrean dibuat otomatis oleh server menggunakan format `A` diikuti tiga digit.
7. Data antrean disimpan dalam database MySQL.
8. Endpoint pengelolaan antrean hanya dapat digunakan oleh pengguna dengan role `ADMIN`.
9. Kredensial login diverifikasi menggunakan bcrypt.
10. JWT diverifikasi sebelum operasi khusus ADMIN dijalankan.

## 8. Batasan Implementasi Minggu 13

Pada tahap Minggu 13, QueueApp telah mengintegrasikan autentikasi JWT dan otorisasi berbasis peran.

Frontend web menggunakan sesi autentikasi untuk melindungi dashboard petugas. Token dikirim melalui header Authorization pada permintaan yang membutuhkan hak akses ADMIN.

Backend menjadi lapisan utama dalam memverifikasi identitas dan hak akses pengguna.

Fitur publik untuk melihat dan mengambil nomor antrean tetap dapat digunakan tanpa login.
