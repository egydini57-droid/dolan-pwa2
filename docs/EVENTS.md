# Kontrak event realtime

> Status: rancangan awal. Event permainan belum diimplementasikan. Semua event permainan berlangsung dalam room yang ditentukan oleh `kodeRoom`.

| Event | Arah | Payload awal | Keterangan |
|---|---|---|---|
| `room:join` | Klien siswa → server | `{ "kodeRoom": "482913", "token": "<jwt>" }` | Validasi token dan gabungkan siswa ke room |
| `room:player-joined` | Server → smartboard | `{ "nama": "Rara", "tim": "A" }` | Siswa masuk |
| `game:start` | Smartboard → server | `{ "sesiId": 12 }` | Mulai sesi |
| `question:show` | Server → peserta | `{ "nomor": 1, "teks": "...", "opsi": [], "durasiDetik": 20 }` | Jangan sertakan kunci jawaban |
| `answer:submit` | Siswa → server | `{ "soalId": 7, "opsi": "B", "waktuMs": 4200 }` | Server menghitung poin |
| `answer:count` | Server → smartboard | `{ "sudah": 12, "total": 30 }` | Jumlah jawaban masuk |
| `answer:reveal` | Smartboard → server | `{ "soalId": 7 }` | Minta buka jawaban |
| `answer:result` | Server → siswa | `{ "benar": true, "poin": 100, "kunci": "B", "pembahasan": "..." }` | Hasil setelah reveal |
| `leaderboard:update` | Server → peserta | `[{ "nama": "Rara", "poin": 100 }]` | Peringkat sementara |
| `sawah:pick` | Kapten siswa → server | `{ "baris": 2, "kolom": 3 }` | Memilih petak |
| `sawah:update` | Server → peserta | `{ "petak": { "baris": 2, "kolom": 3, "tim": "A" }, "timGiliran": "B" }` | Kondisi papan terbaru |
| `question:next` | Smartboard → server | `{}` | Lanjut ke soal berikutnya |
| `game:end` | Server → peserta | `{ "juara": "A", "skorAkhir": {} }` | Sesi selesai |

## Aturan payload

- Jangan kirim kunci jawaban di `question:show`; kirim setelah event reveal.
- Server memvalidasi jawaban dan menghitung poin.
- Bentuk payload dapat berubah sebelum implementasi; catat perubahan di sini dan koordinasikan dengan tim mobile.
