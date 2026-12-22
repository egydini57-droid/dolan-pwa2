# REST API — Dolan PWA

Base URL lokal: `http://localhost:3000/api`. Semua respons berbentuk `{ "data": ..., "pesan": "..." }`. Kecuali health dan login, endpoint memerlukan `Authorization: Bearer <token>` sesuai peran.

## Health dan autentikasi

### `GET /health`
Memeriksa API serta database. Contoh: `{ "data": { "status": "ok", "database": "connected" }, "pesan": "API Dolan PWA aktif" }`.

### `POST /auth/login` — publik
Body: `{ "email": "guru@sekolah.id", "password": "rahasia" }`.
Berhasil: `{ "data": { "token": "<jwt>", "guru": { "id": 1, "nama": "Nama Guru", "email": "guru@sekolah.id", "mapel": "Matematika", "sekolah": "SMA" } }, "pesan": "Berhasil masuk" }`.

### `POST /auth/pairing` — guru
Body `{ "nama": "Smartboard kelas XI" }`; respons memuat `kodePairing`.

## Kuis dan soal — guru

| Method | Path | Isi / hasil |
|---|---|---|
| GET | `/kuis` | Kuis guru dan jumlah soal |
| POST | `/kuis` | `{ "judul", "mapel", "bab", "kelasSasaran", "status": "draf\|siap" }` |
| GET | `/kuis/:id` | Detail kuis dan soal |
| PUT | `/kuis/:id` | Mengubah data kuis |
| DELETE | `/kuis/:id` | Menghapus kuis milik guru |
| POST | `/soal` | `{ "kuisId", "teks", "tipe", "bloom", "opsi": [{ "huruf": "A", "teks": "...", "kunci": true }] }` |
| PUT | `/soal/:id` | `{ "teks", "bloom", "opsi": [...] }`; wajib tepat satu jawaban benar |
| DELETE | `/soal/:id` | Menghapus soal milik guru |

Contoh `POST /soal` berhasil (201):

```json
{
  "data": {
    "id": 12,
    "kuisId": 3,
    "teks": "Suku ke-5 barisan 3, 7, 11, ... adalah?",
    "tipe": "pilihan_ganda",
    "bloom": "C2",
    "kesulitan": "sedang",
    "durasiDetik": 30,
    "pembahasan": "Tambahkan beda 4 sebanyak empat kali.",
    "opsi": [{ "huruf": "A", "teks": "19", "kunci": true }]
  },
  "pesan": "Soal tersimpan"
}
```

## Kelas dan siswa — guru

| Method | Path | Isi / hasil |
|---|---|---|
| GET | `/kelas` | Kelas guru dan jumlah siswa |
| POST | `/kelas` | `{ "nama": "XI IPA 2", "tahunAjaran": "2026/2027" }`; kode gabung dibuat server |
| PUT | `/kelas/:id` | Mengubah nama dan tahun ajaran |
| DELETE | `/kelas/:id` | Menghapus kelas beserta siswanya |
| GET | `/kelas/:id/siswa` | Daftar siswa satu kelas |
| POST | `/kelas/:id/siswa` | `{ "nama": "Rara Anggraini", "nis": "20261040", "tim": "A" }` |
| PUT | `/siswa/:id` | Memperbarui nama, NIS, dan tim |
| DELETE | `/siswa/:id` | Menghapus siswa |

## Sesi dan laporan — guru

| Method | Path | Isi / hasil |
|---|---|---|
| GET | `/sesi?status=berlangsung` | Daftar sesi; status opsional |
| POST | `/sesi` | `{ "nama", "kelasId", "kuisId", "template": "speed_clash\|rebut_sawah", "mode": "latihan\|arena", "jadwal": null }`; respons memberi `kodeRoom` 6 digit |
| PUT | `/sesi/:id` | Mengubah nama, status, atau jadwal |
| DELETE | `/sesi/:id` | Menghapus sesi |
| GET | `/laporan/kelas/:id` | Jawaban dan akurasi per level Bloom |

## Aplikasi siswa — mobile

| Method | Path | Isi / hasil |
|---|---|---|
| POST | `/mobile/masuk` — publik | `{ "kodeKelas": "KLS-7Q2", "nis": "20261001" }`; mengembalikan JWT siswa |
| GET | `/mobile/beranda` — siswa | Profil, statistik, sesi aktif |
| POST | `/mobile/sesi/gabung` — siswa | `{ "kodeRoom": "482193" }` |
| GET | `/mobile/latihan` — siswa | Kuis siap untuk kelas |
| POST | `/mobile/latihan/:kuisId/mulai` — siswa | Memulai latihan; soal dikirim tanpa kunci |
| POST | `/mobile/latihan/percobaan/:id/jawab` — siswa | `{ "soalId", "opsiId", "waktuMs", "yakin": "ragu\|cukup\|yakin" }` |
| GET | `/mobile/latihan/percobaan/:id/hasil` — siswa | Skor, akurasi Bloom, soal salah |
| GET | `/mobile/peringkat?periode=minggu` — siswa | Peringkat kelas dari poin sesi |

Contoh gagal validasi soal (400): `{ "data": null, "pesan": "Harus ada tepat satu kunci jawaban" }`.

## Riwayat kontrak

- 1.0 — kontrak awal Dolan PWA: respons `{ data, pesan }`, JWT guru/siswa, kode room enam digit.
