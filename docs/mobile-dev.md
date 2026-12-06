# QueueApp Mobile — Developer Notes

Dokumentasi pengembangan aplikasi mobile QueueApp menggunakan React Native dan Expo SDK 57.

## 1. Arsitektur Pengembangan

Aplikasi mobile berada di folder `mobile/` dan berjalan di luar Docker.

Backend tetap dijalankan melalui Docker Compose:
- API: `http://localhost:3001/api`
- Web petugas: `http://localhost:5173/`
- Mobile: Expo Go atau emulator Android.

Aplikasi mobile menggunakan REST API yang sama dengan aplikasi web. Mobile ditujukan untuk pengunjung, sedangkan aksi petugas tetap dilakukan melalui web.

## 2. Menjalankan Backend

Dari folder utama repository:

```powershell
docker compose up -d
docker compose ps
```

Pastikan container server dan database berjalan.

Periksa API:

```powershell
Invoke-RestMethod http://localhost:3001/api/queues
```

## 3. Konfigurasi Alamat API

Alamat API dibaca melalui variabel lingkungan `EXPO_PUBLIC_API_URL` pada `mobile/.env`.

Contoh:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:3001/api
```

Sesuaikan alamat IP dengan komputer yang menjalankan backend.

### Perangkat Android fisik

- Komputer dan HP harus terhubung ke jaringan Wi-Fi yang sama.
- Gunakan alamat IPv4 komputer, bukan `localhost`.
- Pastikan firewall mengizinkan koneksi ke port API `3001`.

Untuk melihat alamat IPv4 pada Windows:

```powershell
ipconfig
```

### Emulator Android

Untuk emulator Android standar Android Studio, gunakan alamat host berikut:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3001/api
```

Alamat `10.0.2.2` digunakan emulator Android untuk mengakses komputer host.

## 4. Menjalankan Expo Go

Masuk ke folder mobile:

```powershell
cd mobile
npx.cmd expo start -c
```

Pindai QR menggunakan aplikasi Expo Go pada HP, atau tekan `a` untuk membuka aplikasi di emulator Android.

Opsi `-c` membersihkan cache Metro dan membantu memastikan perubahan konfigurasi environment terbaru digunakan.

## 5. Cache Environment Expo

Variabel `EXPO_PUBLIC_API_URL` dibaca ketika proses bundler dimulai.

Jika alamat API pada `.env` diubah tetapi aplikasi masih menggunakan alamat lama:

1. Hentikan proses Expo dengan `Ctrl + C`.
2. Periksa kembali isi `mobile/.env`.
3. Jalankan ulang dengan:

```powershell
npx.cmd expo start -c
```

Jangan mengandalkan hot reload untuk menerapkan perubahan environment.

## 6. Native Android Build

Expo Go digunakan untuk pengembangan dan pengujian awal.

Untuk menjalankan proyek sebagai aplikasi native Android secara lokal, diperlukan Android Studio, Android SDK, dan perangkat atau emulator Android yang siap digunakan.

Perintah:

```powershell
cd mobile
npx.cmd expo run:android
```

Perintah tersebut membangun dan menjalankan aplikasi native Android. Proses ini berbeda dari menjalankan aplikasi melalui Expo Go.

## 7. Troubleshooting

| Gejala | Kemungkinan penyebab | Penanganan |
|---|---|---|
| Gagal mengakses API dari HP | Menggunakan `localhost` | Gunakan IPv4 komputer |
| Gagal mengakses API dari emulator | Alamat host salah | Gunakan `10.0.2.2` |
| HP tidak dapat terhubung | Jaringan berbeda atau firewall | Gunakan Wi-Fi yang sama dan periksa firewall |
| Alamat API lama masih digunakan | Cache Expo | Jalankan `npx.cmd expo start -c` |
| Server tidak merespons | Container server belum berjalan | Periksa `docker compose ps` |
| Build native gagal | Android SDK atau konfigurasi native belum siap | Periksa Android Studio dan konfigurasi Expo |

## 8. Identitas Aplikasi

Konfigurasi identitas aplikasi berada di `mobile/app.json`.

- Nama aplikasi: QueueApp
- Slug: `queueapp`
- Versi: `0.12.0`
- Android package: `com.upb.bd.queue`
- iOS bundle identifier: `com.upb.bd.queue`

## 9. Batasan Aplikasi Mobile

Aplikasi mobile menyediakan tiga layar pengunjung:

1. Antrean Saat Ini.
2. Ambil Nomor.
3. Nomor Saya.

Aplikasi menggunakan REST API untuk mengambil data dan membuat nomor antrean. Aksi petugas seperti memanggil dan menyelesaikan antrean tetap tersedia melalui aplikasi web.

Nomor antrean milik pengguna disimpan secara lokal menggunakan AsyncStorage agar dapat dibaca kembali setelah aplikasi dibuka ulang.
