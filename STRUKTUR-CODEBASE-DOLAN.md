# Struktur Codebase DOLAN — Pemrograman Web II

**DOLAN (Digital Olah Logika Ajar Nusantara)** — Pendidikan Teknologi Informasi, Universitas Nurul Huda

Dokumen ini untuk mahasiswa **Pemrograman Web II**. Kalian membangun dua hal di satu repositori:

1. **API** (backend \+ database), dan  
2. **Frontend web** untuk guru (dashboard) dan smartboard (arena).

Aplikasi siswa dibuat terpisah oleh mahasiswa **Pemrograman Mobile**, dan nantinya **memakai API buatan kalian**. Jadi API kalian bukan hanya untuk web sendiri: API ini adalah produk yang dipakai tim lain.

---

## Daftar isi

1. [Gambaran besar](#1-gambaran-besar)  
2. [Struktur repositori](#2-struktur-repositori)  
3. [api — backend](#3-api--backend)  
4. [web — dashboard guru dan smartboard](#4-web--dashboard-guru-dan-smartboard)  
5. [Cara frontend memanggil API](#5-cara-frontend-memanggil-api)  
6. [Daftar endpoint REST](#6-daftar-endpoint-rest)  
7. [API untuk aplikasi mobile](#7-api-untuk-aplikasi-mobile)  
8. [Realtime (Socket.io)](#8-realtime-socketio)  
9. [ERD (rancangan database)](#9-erd-rancangan-database)  
10. [Menjalankan di komputer sendiri](#10-menjalankan-di-komputer-sendiri)  
11. [Tahapan pengerjaan semester ini](#11-tahapan-pengerjaan-semester-ini)  
12. [Aturan main untuk tim](#12-aturan-main-untuk-tim)

---

## 1\. Gambaran besar

```mermaid
flowchart LR
    subgraph REPO_WEB["Repo Pemrograman Web II (kalian)"]
        G["web /guru<br/>Dashboard guru"]
        S["web /arena<br/>Smartboard"]
        A["api<br/>Express + MySQL"]
        D[("MySQL")]
        G -- REST --> A
        S -- REST + Socket.io --> A
        A --> D
    end

    subgraph REPO_MOBILE["Repo Pemrograman Mobile (tim lain)"]
        M["Aplikasi siswa<br/>Expo"]
    end

    M -- "REST + Socket.io<br/>(memakai API kalian)" --> A
```

&nbsp;

| Bagian | Teknologi | Siapa |
| :---- | :---- | :---- |
| `api/` | Node.js, Express, MySQL (+ Socket.io dari starter kit) | **Pemrograman Web II** |
| `web/` | React \+ Vite \+ React Router | **Pemrograman Web II** |
| Aplikasi siswa | React Native \+ Expo (repo terpisah) | Pemrograman Mobile |

**Kenapa backend pakai Express?** Satu bahasa (JavaScript) dari database sampai tampilan, jadi kalian tidak perlu berpindah bahasa saat mengerjakan API dan React.

**Dua cara komunikasi:**

| Cara | Untuk apa | Contoh |
| :---- | :---- | :---- |
| **REST** | Data yang disimpan: CRUD kuis, soal, kelas, sesi, laporan | Guru menyimpan soal baru |
| **Socket.io** | Hal yang terjadi serentak saat game berlangsung | Soal muncul bersamaan di smartboard dan semua HP |

> Aturan sederhana: **perlu disimpan → REST. Perlu terjadi serentak saat bermain → Socket.io.**

---

## 2\. Struktur repositori

```
dolan-web/
├── api/                 ← backend: REST API + database (+ realtime)
├── web/                 ← React: dashboard guru (/guru) + smartboard (/arena)
├── docs/                ← dokumentasi API untuk tim mobile
│   ├── API.md           ← daftar endpoint + contoh request/response
│   ├── EVENTS.md        ← daftar event realtime
│   └── dolan.postman_collection.json
└── README.md
```

Folder `docs/` **wajib**. Tim mobile tidak membaca kode kalian; mereka hanya membaca dokumentasi ini. Kalau dokumentasinya tidak jelas, mereka tidak bisa bekerja.

---

## 3\. api — backend

```
api/
├── src/
│   ├── index.js              ← titik masuk: menyalakan Express (+ Socket.io)
│   ├── config/
│   │   └── db.js             ← koneksi MySQL (mysql2)
│   ├── middleware/
│   │   ├── authGuru.js       ← cek token JWT guru
│   │   ├── authSiswa.js      ← cek token siswa (dipakai aplikasi mobile)
│   │   └── errorHandler.js   ← semua error dikembalikan dalam format yang sama
│   ├── routes/               ← satu file = satu kelompok URL
│   │   ├── auth.routes.js
│   │   ├── kuis.routes.js
│   │   ├── soal.routes.js
│   │   ├── kelas.routes.js
│   │   ├── siswa.routes.js
│   │   ├── sesi.routes.js
│   │   ├── laporan.routes.js
│   │   └── mobile.routes.js  ← endpoint khusus aplikasi siswa (bab 7)
│   ├── controllers/          ← logika tiap URL (nama sama dengan routes)
│   ├── models/               ← query SQL (satu file per tabel)
│   └── realtime/             ← DARI STARTER KIT DOSEN (lihat bab 8)
│       ├── index.js
│       └── events.js         ← daftar nama event
├── database/
│   ├── schema.sql            ← CREATE TABLE (sesuai ERD bab 9)
│   └── seed.sql              ← data contoh: 1 guru, 2 kelas, 3 kuis, 20 siswa
├── .env.example
└── package.json
```

**Alur satu request**, contoh guru menyimpan soal:

```
POST /api/soal
   → routes/soal.routes.js          mencocokkan URL
   → middleware/authGuru.js         apakah guru sudah login?
   → controllers/soal.controller.js validasi isi soal
   → models/soal.model.js           INSERT ke MySQL
   ← { data: { ...soal }, pesan: "Soal tersimpan" }
```

**Format respons selalu sama.** Ini penting karena web dan mobile sama-sama membaca respons kalian:

```json
// berhasil
{ "data": { "id": 12, "teks": "..." }, "pesan": "Soal tersimpan" }

// gagal
{ "data": null, "pesan": "Harus ada tepat satu kunci jawaban" }
```

Contoh controller:

```js
// api/src/controllers/soal.controller.js
import * as Soal from '../models/soal.model.js';

export async function buatSoal(req, res) {
  const { kuisId, teks, opsi } = req.body;

  if (!teks || !kuisId) {
    return res.status(400).json({ data: null, pesan: 'Teks soal dan kuis wajib diisi' });
  }
  if (!opsi || opsi.filter((o) => o.kunci).length !== 1) {
    return res.status(400).json({ data: null, pesan: 'Harus ada tepat satu kunci jawaban' });
  }

  const soal = await Soal.simpan({ ...req.body, guruId: req.guru.id });
  res.status(201).json({ data: soal, pesan: 'Soal tersimpan' });
}
```

---

## 4\. web — dashboard guru dan smartboard

Satu proyek React dengan **dua area**:

- `/guru/...` → dashboard guru di laptop (terang, ada sidebar)  
- `/arena/...` → smartboard di kelas (gelap, layar penuh 16:9)

```
web/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── router.jsx
│   │
│   ├── layouts/
│   │   ├── GuruLayout.jsx         ← sidebar + konten
│   │   └── ArenaLayout.jsx        ← layar penuh 16:9
│   │
│   ├── pages/
│   │   ├── guru/                  ← urutan sama dengan desain 1–8
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BerandaPage.jsx        (1)
│   │   │   ├── BankSoalPage.jsx       (2)
│   │   │   ├── FormSoalPage.jsx       (3)
│   │   │   ├── SesiGamePage.jsx       (4)
│   │   │   ├── FormSesiPage.jsx       (5)
│   │   │   ├── KelasSiswaPage.jsx     (6)
│   │   │   ├── LaporanPage.jsx        (7)
│   │   │   └── PengaturanPage.jsx     (8)
│   │   └── arena/
│   │       ├── ArenaLoginPage.jsx     ← pairing QR / kode
│   │       ├── ArenaBerandaPage.jsx   ← daftar sesi siap main
│   │       ├── SpeedClashPage.jsx
│   │       └── RebutSawahPage.jsx
│   │
│   ├── components/
│   │   ├── ui/       Button, Card, Badge, Input, Select, Toggle, ProgressBar
│   │   ├── guru/     Sidebar, StatCard, KuisCard, SoalTable, OpsiInput,
│   │   │             SesiTable, StatusBadge, BloomBadge, SiswaTable
│   │   └── arena/    RoomCode, Timer, OptionTile, Leaderboard,
│   │                 TeamBadge, SawahBoard, SawahPlot
│   │
│   ├── services/                  ← SATU-SATUNYA tempat yang memanggil API
│   │   ├── api.js
│   │   └── socket.js
│   │
│   ├── hooks/        useKuis.js, useSesi.js, useArena.js
│   ├── theme/        tokens.js   ← warna utama + warna tim A–D
│   └── data/         dummy.js    ← dipakai di tahap template UI
├── .env.example                  ← VITE_API_URL=http://localhost:3000
└── package.json
```

**Rute:**

```jsx
// web/src/router.jsx (ringkas)
<Routes>
  <Route path="/login" element={<LoginPage />} />

  <Route path="/guru" element={<GuruLayout />}>
    <Route index element={<BerandaPage />} />
    <Route path="bank-soal" element={<BankSoalPage />} />
    <Route path="soal/baru" element={<FormSoalPage />} />
    <Route path="soal/:id/edit" element={<FormSoalPage />} />
    <Route path="sesi" element={<SesiGamePage />} />
    <Route path="sesi/baru" element={<FormSesiPage />} />
    <Route path="kelas" element={<KelasSiswaPage />} />
    <Route path="laporan" element={<LaporanPage />} />
    <Route path="pengaturan" element={<PengaturanPage />} />
  </Route>

  <Route path="/arena" element={<ArenaLayout />}>
    <Route index element={<ArenaLoginPage />} />
    <Route path="beranda" element={<ArenaBerandaPage />} />
    <Route path="speed/:kodeRoom" element={<SpeedClashPage />} />
    <Route path="sawah/:kodeRoom" element={<RebutSawahPage />} />
  </Route>
</Routes>
```

&nbsp;

**Warna tim** ada di `theme/tokens.js` dan **tidak boleh diubah**, karena aplikasi mobile memakai warna yang sama (tercantum juga di `docs/API.md`):

```js
export const TIM = {
  A: { nama: 'Komering', bg: '#A5B4FC', fg: '#1E1B4B' },
  B: { nama: 'Ogan',     bg: '#FDBA74', fg: '#431407' },
  C: { nama: 'Lematang', bg: '#5EEAD4', fg: '#042F2E' },
  D: { nama: 'Musi',     bg: '#F9A8D4', fg: '#500724' },
};
```

---

## 5\. Cara frontend memanggil API

**Halaman tidak pernah memanggil `fetch` langsung.** Semua lewat `services/api.js`. Dengan cara ini, tahap template UI dan tahap fungsional memakai halaman yang sama; hanya isi `services/` yang berubah.

```js
// web/src/services/api.js
import { dummyKuis } from '../data/dummy.js';

const BASE = import.meta.env.VITE_API_URL;
const PAKAI_DUMMY = true; // tahap template UI: true. Setelah API jadi: false.

async function panggil(url, opsi = {}) {
  const res = await fetch(`${BASE}/api${url}`, {
    ...opsi,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.pesan);
  return json.data;
}

export async function ambilDaftarKuis() {
  if (PAKAI_DUMMY) return dummyKuis;
  return panggil('/kuis');
}

export async function simpanSoal(soal) {
  return panggil('/soal', { method: 'POST', body: JSON.stringify(soal) });
}
```

Pemakaian di halaman:

```jsx
// web/src/pages/guru/BankSoalPage.jsx (inti saja)
const [kuis, setKuis] = useState([]);

useEffect(() => {
  ambilDaftarKuis().then(setKuis);
}, []);

return kuis.map((k) => <KuisCard key={k.id} kuis={k} />);
```

&nbsp;

---

## 6\. Daftar endpoint REST

Semua URL diawali `/api`. 🔒 \= butuh token guru.

| Method | URL | Fungsi |
| :---- | :---- | :---- |
| POST | `/auth/login` | Login guru, mengembalikan token |
| POST | `/auth/pairing` 🔒 | Menghubungkan smartboard dengan kode pairing |
| GET | `/kuis` 🔒 | Daftar kuis milik guru |
| POST | `/kuis` 🔒 | Membuat kuis |
| GET | `/kuis/:id` 🔒 | Detail kuis \+ semua soalnya |
| PUT | `/kuis/:id` 🔒 | Mengubah kuis |
| DELETE | `/kuis/:id` 🔒 | Menghapus kuis |
| POST | `/soal` 🔒 | Menambah soal ke kuis |
| PUT | `/soal/:id` 🔒 | Mengubah soal |
| DELETE | `/soal/:id` 🔒 | Menghapus soal |
| GET | `/kelas` 🔒 | Daftar kelas guru |
| POST | `/kelas` 🔒 | Membuat kelas (kode bergabung dibuat otomatis) |
| PUT / DELETE | `/kelas/:id` 🔒 | Mengubah / menghapus kelas |
| GET | `/kelas/:id/siswa` 🔒 | Daftar siswa satu kelas |
| POST | `/kelas/:id/siswa` 🔒 | Menambah siswa |
| PUT / DELETE | `/siswa/:id` 🔒 | Mengubah / menghapus siswa |
| GET | `/sesi?status=` 🔒 | Daftar sesi |
| POST | `/sesi` 🔒 | Membuat sesi, mengembalikan `kodeRoom` |
| PUT / DELETE | `/sesi/:id` 🔒 | Mengubah / menghapus sesi |
| GET | `/laporan/kelas/:id` 🔒 | Rekap akurasi per level Bloom |

---

## 7\. API untuk aplikasi mobile

Aplikasi siswa (Pemrograman Mobile) akan memanggil endpoint di bawah ini. **Kalian yang membuatnya**, tim mobile yang memakainya.

Semua diawali `/api/mobile`. 🔑 \= butuh token siswa.

| Method | URL | Fungsi | Layar mobile |
| :---- | :---- | :---- | :---- |
| POST | `/mobile/masuk` | Siswa masuk dengan kode kelas \+ NIS, mengembalikan token siswa | Splash / masuk |
| GET | `/mobile/beranda` 🔑 | Sesi yang sedang berlangsung di kelasnya, statistik, latihan terakhir | Beranda siswa |
| POST | `/mobile/sesi/gabung` 🔑 | Bergabung ke sesi dengan `kodeRoom` | Join room |
| GET | `/mobile/latihan` 🔑 | Daftar latihan untuk kelas siswa | Latihan: daftar |
| POST | `/mobile/latihan/:kuisId/mulai` 🔑 | Memulai satu percobaan latihan | Latihan: soal |
| POST | `/mobile/latihan/percobaan/:id/jawab` 🔑 | Mengirim satu jawaban (+ tingkat keyakinan) | Latihan: soal |
| GET | `/mobile/latihan/percobaan/:id/hasil` 🔑 | Nilai, akurasi per Bloom, nomor yang salah | Latihan: hasil |
| GET | `/mobile/peringkat?periode=minggu` 🔑 | Peringkat siswa dan tim di kelasnya | Peringkat |

### Kewajiban kalian sebagai penyedia API

1. **Dokumentasikan setiap endpoint** di `docs/API.md`: URL, method, contoh body, contoh respons berhasil dan gagal.  
2. **Buat koleksi Postman** (`docs/dolan.postman_collection.json`) supaya tim mobile bisa mencoba tanpa membaca kode.  
3. **Aktifkan CORS** di Express. Tanpa ini, aplikasi lain tidak bisa memanggil API kalian.  
4. **Jangan mengubah bentuk respons diam-diam.** Kalau harus berubah, catat di `docs/API.md` bagian *Riwayat perubahan* dan beri tahu tim mobile.  
5. **API harus bisa diakses dari HP.** `localhost` di laptop tidak bisa dibuka HP. Untuk uji bersama, API dijalankan di server kampus (staging) yang disiapkan dosen, atau sementara lewat IP laptop di Wi-Fi yang sama.

### Contoh dokumentasi satu endpoint di `docs/API.md`

````md
### POST /api/mobile/masuk

Siswa masuk dengan kode kelas dan NIS.

Body:
```json
{ "kodeKelas": "KLS-7Q2", "nis": "20261040" }
```

Berhasil (200):
```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "siswa": { "id": 41, "nama": "Rara Anggraini", "kelas": "XI IPA 2", "tim": "A" }
  },
  "pesan": "Berhasil masuk"
}
```

Gagal (404):
```json
{ "data": null, "pesan": "Kode kelas atau NIS tidak ditemukan" }
```
````

&nbsp;

---

## 8\. Realtime (Socket.io)

Realtime adalah bagian tersulit, jadi **folder `api/src/realtime/` disediakan oleh dosen di starter kit**. Kalian cukup memakainya: menghubungkan smartboard dan mencatat hasil ke database. Bagi tim yang ingin tantangan, memodifikasi handler realtime menjadi nilai bonus.

### Alur satu sesi Speed Clash

```mermaid
sequenceDiagram
    participant G as Web guru
    participant SB as Smartboard (/arena)
    participant API as API kalian
    participant HP as Aplikasi siswa (tim mobile)

    G->>API: POST /api/sesi (kuis, kelas, template)
    API-->>G: sesi tersimpan, kodeRoom = 482913
    SB->>API: masuk room 482913 sebagai host
    HP->>API: room:join { kodeRoom, token siswa }
    API-->>SB: room:player-joined
    SB->>API: game:start
    API-->>SB: question:show
    API-->>HP: question:show (tanpa kunci jawaban)
    HP->>API: answer:submit { opsi, waktuMs }
    API-->>SB: answer:count
    SB->>API: answer:reveal
    API-->>HP: answer:result (benar/salah, poin)
    API-->>SB: leaderboard:update
    SB->>API: question:next (diulang)
    API-->>SB: game:end
    API-->>HP: game:end
```

&nbsp;

### Daftar event (dicatat juga di `docs/EVENTS.md`)

| Event | Arah | Isi data |
| :---- | :---- | :---- |
| `room:join` | HP → server | `{ kodeRoom, token }` |
| `room:player-joined` | server → smartboard | `{ nama, tim }` |
| `game:start` | smartboard → server | `{ sesiId }` |
| `question:show` | server → semua | `{ nomor, teks, opsi, durasiDetik }` (tanpa kunci) |
| `answer:submit` | HP → server | `{ opsi, waktuMs }`; server memakai soal aktif |
| `answer:count` | server → smartboard | `{ sudah, total }` |
| `answer:reveal` | smartboard → server | `{ soalId }` |
| `answer:result` | server → HP | `{ benar, poin, kunci, pembahasan }` |
| `leaderboard:update` | server → semua | `[{ nama, poin }]` |
| `sawah:pick` | HP kapten → server | `{ baris, kolom }` |
| `sawah:update` | server → semua | `{ petak, timGiliran }` |
| `question:next` | smartboard → server | `{}` |
| `game:end` | server → semua | `{ juara, skorAkhir }` |

**Dua aturan keamanan yang wajib:**

- Kunci jawaban **tidak pernah** dikirim sebelum `answer:reveal`. Kalau dikirim lebih awal, siswa bisa membacanya.  
- Poin dihitung **di server**. Aplikasi siswa hanya mengirim pilihan dan waktu.

---

## 9\. ERD (rancangan database)

```mermaid
erDiagram
    GURU ||--o{ KELAS : mengampu
    GURU ||--o{ KUIS : membuat
    GURU ||--o{ SESI : membuat
    GURU ||--o{ SMARTBOARD : menghubungkan

    KELAS ||--o{ SISWA : berisi
    KELAS ||--o{ SESI : mengikuti

    KUIS ||--o{ SOAL : berisi
    SOAL ||--o{ OPSI : punya

    KUIS ||--o{ SESI : dipakai_di
    SESI ||--o{ PESERTA_SESI : diikuti
    SISWA ||--o{ PESERTA_SESI : ikut
    SESI ||--o{ PETAK_SAWAH : papan

    KUIS ||--o{ LATIHAN : dikerjakan
    SISWA ||--o{ LATIHAN : mengerjakan

    SISWA ||--o{ JAWABAN : memberi
    SOAL ||--o{ JAWABAN : dijawab
    OPSI |o--o{ JAWABAN : dipilih
    SESI |o--o{ JAWABAN : dalam_sesi
    LATIHAN |o--o{ JAWABAN : dalam_latihan

    GURU {
        int id PK
        varchar nama
        varchar email UK
        varchar password_hash
        varchar mapel
        varchar sekolah
        datetime created_at
    }
    KELAS {
        int id PK
        int guru_id FK
        varchar nama
        varchar tahun_ajaran
        varchar kode_gabung UK
    }
    SISWA {
        int id PK
        int kelas_id FK
        varchar nama
        varchar nis
        char tim_default "A/B/C/D"
        datetime login_terakhir
    }
    KUIS {
        int id PK
        int guru_id FK
        varchar judul
        varchar mapel
        varchar bab
        varchar kelas_sasaran
        enum status "draf/siap"
    }
    SOAL {
        int id PK
        int kuis_id FK
        enum tipe "pilihan_ganda/benar_salah/isian"
        text teks
        enum bloom "C1-C6"
        enum kesulitan "mudah/sedang/sulit"
        int durasi_detik
        text pembahasan
    }
    OPSI {
        int id PK
        int soal_id FK
        char huruf "A-D"
        varchar teks
        boolean is_kunci
    }
    SESI {
        int id PK
        int guru_id FK
        int kuis_id FK
        int kelas_id FK
        varchar nama
        enum template "speed_clash/rebut_sawah"
        enum mode "latihan/arena"
        char kode_room UK
        enum status "draf/terjadwal/berlangsung/selesai"
        datetime jadwal
        datetime mulai_at
        datetime selesai_at
    }
    PESERTA_SESI {
        int id PK
        int sesi_id FK
        int siswa_id FK
        char tim
        int poin
        boolean tereliminasi
    }
    PETAK_SAWAH {
        int id PK
        int sesi_id FK
        tinyint baris
        tinyint kolom
        int nilai "100/200/300/500"
        char tim_pemilik "null = kosong"
    }
    LATIHAN {
        int id PK
        int siswa_id FK
        int kuis_id FK
        int skor
        datetime mulai_at
        datetime selesai_at
    }
    JAWABAN {
        int id PK
        int siswa_id FK
        int soal_id FK
        int opsi_id FK "null untuk isian"
        int sesi_id FK "null jika dari latihan"
        int latihan_id FK "null jika dari sesi"
        varchar isian
        boolean benar
        int waktu_ms
        enum yakin "ragu/cukup/yakin"
        datetime created_at
    }
    SMARTBOARD {
        int id PK
        int guru_id FK
        varchar nama
        varchar kode_pairing
        datetime terakhir_aktif
    }
```

&nbsp;

### Penjelasan tiap tabel

| Tabel | Isi | Dipakai oleh |
| :---- | :---- | :---- |
| `guru` | Akun guru (email \+ kata sandi) | Web |
| `kelas` | Kelas yang diampu; `kode_gabung` untuk siswa masuk | Web, mobile |
| `siswa` | Data siswa; masuk dengan kode kelas \+ NIS, tanpa kata sandi | Web, mobile |
| `kuis` | Kumpulan soal per bab | Web, mobile (latihan) |
| `soal` | Satu butir soal, selalu punya level Bloom | Web, mobile |
| `opsi` | Pilihan A–D, tepat satu `is_kunci = true` per soal | Web, mobile |
| `sesi` | Satu kali permainan di kelas | Web, smartboard, mobile |
| `peserta_sesi` | Siswa yang ikut sesi, timnya, poinnya | Smartboard, mobile |
| `petak_sawah` | Papan 5×5 Rebut Sawah (25 baris per sesi) | Smartboard, mobile |
| `latihan` | Satu percobaan latihan mandiri | Mobile |
| `jawaban` | Setiap jawaban siswa, dari sesi maupun latihan | Laporan, peringkat |
| `smartboard` | Perangkat smartboard yang terhubung | Web |

**Kenapa `jawaban` punya `sesi_id` dan `latihan_id`?** Jawaban bisa dari sesi di kelas atau dari latihan mandiri. Satu tabel untuk keduanya membuat laporan cukup dengan satu query. Aturannya: salah satu terisi, yang lain `NULL`.

**Kolom `yakin` untuk apa?** Saat latihan, siswa memilih *Ragu / Cukup yakin / Yakin* sebelum memeriksa jawaban. Laporan guru memakai data ini untuk menemukan soal yang dijawab **yakin tapi salah**, tanda miskonsepsi.

**Contoh query laporan: akurasi per level Bloom untuk satu kelas**

```sql
SELECT s.bloom,
       ROUND(AVG(j.benar) * 100) AS persen_benar,
       COUNT(*) AS jumlah_jawaban
FROM jawaban j
JOIN soal s   ON s.id = j.soal_id
JOIN siswa sw ON sw.id = j.siswa_id
WHERE sw.kelas_id = 2
GROUP BY s.bloom
ORDER BY s.bloom;
```

---

## 10\. Menjalankan di komputer sendiri

**Yang perlu dipasang:** Node.js 20 atau lebih baru, dan MySQL (atau XAMPP).

```sh
# 1. Database
mysql -u root -p < api/database/schema.sql
mysql -u root -p dolan < api/database/seed.sql

# 2. API (terminal 1)
cd api && cp .env.example .env && npm install && npm run dev
#    → http://localhost:3000

# 3. Web guru + smartboard (terminal 2)
cd web && cp .env.example .env && npm install && npm run dev
#    → http://localhost:5173/guru   dan   http://localhost:5173/arena
```

**Isi `.env`:**

```sh
# api/.env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=dolan
JWT_SECRET=ganti-dengan-teks-acak
CORS_ORIGIN=*

# web/.env
VITE_API_URL=http://localhost:3000
```

**Uji API tanpa frontend:** impor `docs/dolan.postman_collection.json` ke Postman, lalu coba endpoint satu per satu. Biasakan menguji API dulu sebelum menyambungkan ke React.

---

## 11\. Tahapan pengerjaan semester ini

| Tahap | Yang dikerjakan | Folder |
| :---- | :---- | :---- |
| **1\. Template UI** | Semua halaman guru dan arena dengan data dummy | `web/src/pages`, `components`, `data/dummy.js` |
| **2\. Database \+ REST API** | `schema.sql`, routes, controllers, models untuk CRUD kuis, soal, kelas, siswa, sesi | `api/` |
| **3\. Integrasi frontend** | Ganti `PAKAI_DUMMY` menjadi `false`, sambungkan semua halaman ke API | `web/src/services/api.js` |
| **4\. API mobile \+ dokumentasi** | Endpoint `/api/mobile/...`, `docs/API.md`, koleksi Postman | `api/`, `docs/` |
| **5\. Realtime (target ideal)** | Smartboard tersambung ke handler realtime dari starter kit | `web/src/services/socket.js`, `hooks/useArena.js` |

Tahap 1–3 adalah **target minimal**. Tahap 4 wajib sebelum tim mobile mulai menyambungkan aplikasinya. Tahap 5 adalah target ideal.

---

## 12\. Aturan main untuk tim

1. **Semua panggilan API hanya di `services/`.** Halaman dan komponen tidak boleh memanggil `fetch` langsung.  
2. **Format respons API selalu `{ data, pesan }`**, baik berhasil maupun gagal.  
3. **Setiap endpoint baru wajib masuk `docs/API.md`** pada commit yang sama.  
4. **Warna tim A–D tidak boleh diubah.** Warna lain bebas dikreasikan.  
5. **Satu komponen \= satu file**, nama file sama dengan nama komponen (`SoalTable.jsx`).  
6. **Data dummy di `data/dummy.js`**, bukan ditulis langsung di JSX.  
7. **Validasi di API, bukan hanya di form.** Form bisa dilewati lewat Postman; API tidak boleh percaya begitu saja.  
8. **Commit kecil dan sering**, pesannya jelas: `tambah validasi kunci jawaban di POST /soal`.  
9. **Jangan commit `.env`.** Yang di-commit hanya `.env.example`.
