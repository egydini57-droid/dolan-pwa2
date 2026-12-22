# Kontrak REST API DOLAN

> Status: rancangan awal. Selain `GET /api/health`, endpoint di bawah belum diimplementasikan. Contoh payload menjadi kontrak yang perlu disepakati dan disesuaikan bersama tim mobile saat backend dibuat.

## Dasar

- Base URL lokal: `http://localhost:3000/api`
- JSON request/response; respons memakai `{ "data": ..., "pesan": "..." }`.
- Endpoint bertanda 🔒 memerlukan `Authorization: Bearer <token>`.
- Token guru dan siswa diterbitkan oleh endpoint login masing-masing.

## Health check

### `GET /api/health`

Berhasil (`200`):

```json
{ "data": { "status": "ok" }, "pesan": "API DOLAN aktif" }
```

## Autentikasi guru

### `POST /api/auth/login`

Request:

```json
{ "email": "guru@example.com", "password": "rahasia" }
```

Berhasil (`200`):

```json
{ "data": { "token": "<jwt>", "guru": { "id": 1, "nama": "Dewi" } }, "pesan": "Berhasil masuk" }
```

Gagal (`401`):

```json
{ "data": null, "pesan": "Email atau kata sandi tidak sesuai" }
```

## Endpoint guru

Semua endpoint berikut adalah rancangan dan memerlukan token guru:

| Method | Path | Tujuan |
|---|---|---|
| GET, POST | `/api/kuis` | Daftar dan membuat kuis |
| GET, PUT, DELETE | `/api/kuis/:id` | Detail, ubah, dan hapus kuis |
| GET, POST | `/api/kuis/:id/soal` | Daftar dan menambahkan soal |
| PUT, DELETE | `/api/soal/:id` | Ubah dan hapus soal |
| GET, POST | `/api/kelas` | Daftar dan membuat kelas |
| GET, POST | `/api/kelas/:id/siswa` | Daftar dan menambahkan siswa |
| GET, POST | `/api/sesi` | Daftar dan membuat sesi |
| GET, PUT, DELETE | `/api/sesi/:id` | Detail, ubah, dan hapus sesi |
| GET | `/api/laporan/kelas/:id` | Ringkasan hasil kelas |

## Endpoint aplikasi mobile

Semua endpoint berikut adalah rancangan:

| Method | Path | Auth | Tujuan |
|---|---|---|---|
| POST | `/api/mobile/masuk` | — | Masuk memakai kode kelas dan NIS |
| GET | `/api/mobile/beranda` | Siswa | Ringkasan beranda siswa |
| POST | `/api/mobile/sesi/gabung` | Siswa | Bergabung ke sesi memakai kode room |
| GET | `/api/mobile/latihan` | Siswa | Daftar latihan |
| POST | `/api/mobile/latihan/:kuisId/mulai` | Siswa | Memulai percobaan latihan |
| POST | `/api/mobile/latihan/percobaan/:id/jawab` | Siswa | Mengirim jawaban |
| GET | `/api/mobile/latihan/percobaan/:id/hasil` | Siswa | Melihat hasil latihan |
| GET | `/api/mobile/peringkat?periode=minggu` | Siswa | Melihat peringkat kelas |

### Contoh `POST /api/mobile/masuk`

Request:

```json
{ "kodeKelas": "KLS-7Q2", "nis": "20261040" }
```

Berhasil (`200`):

```json
{ "data": { "token": "<jwt>", "siswa": { "id": 41, "nama": "Rara", "kelas": "XI IPA 2", "tim": "A" } }, "pesan": "Berhasil masuk" }
```

Gagal (`404`):

```json
{ "data": null, "pesan": "Kode kelas atau NIS tidak ditemukan" }
```

## Format error umum

```json
{ "data": null, "pesan": "Penjelasan kesalahan" }
```

## Riwayat perubahan

| Versi | Catatan |
|---|---|
| 0.1.0 | Kerangka kontrak awal untuk integrasi web dan mobile. |
