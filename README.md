# DOLAN

DOLAN (Digital Olah Logika Ajar Nusantara) adalah aplikasi pembelajaran berbasis kuis untuk guru dan siswa. Repo ini menampung frontend React, kerangka REST API, dan dokumentasi integrasi untuk tim mobile.

## Struktur proyek

```text
dolan-pwa2/
├── api/                 # Backend REST, database, dan realtime
│   ├── database/        # Schema dan seed SQL
│   └── src/realtime/    # Integrasi event realtime
├── web/                 # React + Vite
├── docs/                # Kontrak API, event, dan Postman
└── README.md
```

Rincian rancangan ada di [STRUKTUR-CODEBASE-DOLAN.md](./STRUKTUR-CODEBASE-DOLAN.md). Kontrak endpoint dan event untuk integrasi mobile tersedia di folder `docs/`.

## Menjalankan web

```bash
cd web
npm install
npm run dev
```

Perintah build dan lint juga dijalankan dari folder `web/` dengan `npm run build` dan `npm run lint`.

## Komponen

- `web/`: dashboard guru dan pengalaman smartboard berbasis React/Vite.
- `api/`: tempat implementasi API Node.js, database MySQL, dan Socket.io.
- `docs/API.md`: kontrak endpoint REST untuk web dan aplikasi mobile.
- `docs/EVENTS.md`: rancangan komunikasi realtime.
- `docs/dolan.postman_collection.json`: koleksi request API untuk Postman.

## Menjalankan API

```bash
cd api
npm install
Copy-Item .env.example .env
npm run dev
```

Siapkan MySQL, lalu jalankan `api/database/schema.sql` dan `api/database/seed.sql`. Route API sudah disusun; controller fitur masih mengembalikan `501` sampai logika tiap endpoint dibuat. Endpoint pemeriksaan `GET /api/health` sudah aktif.
