# Dolan PWA

Repo ini berisi REST API untuk tim web/mobile dan aplikasi React untuk dashboard guru serta smartboard. Nama produk tetap **Dolan PWA**.

```text
dolan-pwa2/
├── api/                 Express, MySQL, JWT, Socket.IO
├── web/                 React dashboard guru (/guru) + smartboard (/arena)
├── docs/                kontrak API, event, dan koleksi Postman
├── README.md
└── STRUKTUR-CODEBASE-DOLAN.md
```

## Kebutuhan
- Node.js 20 atau lebih baru
- MySQL 8 atau MariaDB dari XAMPP

## Menjalankan lokal
1. Impor `api/database/schema.sql`, lalu `api/database/seed.sql` melalui phpMyAdmin atau MySQL CLI.
2. Salin `api/.env.example` menjadi `api/.env`, lalu atur koneksi MySQL dan `JWT_SECRET`.
3. Jalankan `npm install` dari folder proyek.
4. Jalankan `npm run seed --workspace @dolan/api` untuk membuat hash kata sandi akun demo.
5. Jalankan API dengan `npm run dev:api` (http://localhost:3000).
6. Jalankan web dengan `npm run dev` (http://localhost:5173). Guru: `/guru`; smartboard: `/arena`.

Akun demo lokal: `guru@dolanpwa.test` / `password`. Ganti kredensial dan secret sebelum aplikasi dibagikan atau dipasang di server.

## Perintah
- `npm run dev:api` — Express + Socket.IO dengan pemantauan perubahan
- `npm run dev` — Vite, port 5173
- `npm run build` — build frontend
- `npm run lint` — pemeriksaan ESLint frontend

API memakai format respons `{ "data": ..., "pesan": "..." }`. Endpoint dan contoh permintaan ada di [docs/API.md](docs/API.md); event realtime ada di [docs/EVENTS.md](docs/EVENTS.md). Koleksi dapat diimpor dari `docs/dolan.postman_collection.json`.

Integrasi REST API berada di `web/src/services/api.js`; smartboard memakai Socket.IO. Atur `VITE_API_URL` dan `VITE_SOCKET_URL` di `web/.env` bila alamat API berbeda.
