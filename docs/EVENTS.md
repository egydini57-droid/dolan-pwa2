# Socket.IO Events — Dolan PWA

Socket.IO berjalan di alamat API. JWT dapat dikirim pada handshake `auth.token` atau di payload `room:join`. Token guru hanya dapat mengendalikan sesi miliknya; token siswa dibuat melalui `POST /api/mobile/masuk` dan hanya dapat bergabung ke kelas yang sesuai.

| Event | Arah | Payload / hasil |
|---|---|---|
| `room:join` | client → server | `{ kodeRoom, token }`; token boleh juga dikirim di handshake; server mengirim `room:joined` atau `server:error` |
| `room:joined` | server → client | `{ sesiId, kodeRoom, nama, status, template, tim }` |
| `room:player-joined` | server → room | `{ nama, tim }` |
| `game:start` | guru → server | `{ sesiId }`; mulai sesi dan kirim pertanyaan pertama |
| `question:show` | server → room | `{ nomor, total, id, teks, bloom, opsi, durasiDetik }`; opsi tanpa kunci |
| `answer:submit` | siswa → server | `{ opsi, waktuMs }`; `opsi` boleh berupa huruf pilihan atau ID opsi; server memakai soal aktif dan menghitung poin |
| `answer:count` | server → room | `{ sudah, total }` |
| `answer:reveal` | guru → server | `{ soalId }`; simpan jawaban dan kirim hasil privat ke siswa |
| `answer:result` | server → siswa yang menjawab | `{ benar, poin, kunci, pembahasan }` |
| `answer:revealed` | server → room | `{ soalId, kunci }` setelah guru membuka jawaban |
| `leaderboard:update` | server → room | `[{ nama, tim, poin }]` |
| `sawah:state` | server → client | `{ petak: [{ baris, kolom, nilai, timPemilik }], timGiliran, jumlahTerkuasai }`; snapshot papan 5×5 |
| `sawah:pick` | siswa → server | `{ baris, kolom }`; koordinat 0–4. Server hanya menerima giliran tim yang benar dan petak kosong, lalu menyimpannya |
| `sawah:update` | server → room | `{ petak: { baris, kolom, nilai, timPemilik }, timGiliran, jumlahTerkuasai }` |
| `question:next` | guru → server | Lanjutkan soal atau akhiri sesi |
| `game:end` | server → room | `{ juara, skorAkhir }`; juara Rebut Sawah adalah kode tim pemilik petak terbanyak, atau `null` jika seri |
| `server:error` | server → client | `{ pesan }` |

```js
const socket = io('http://localhost:3000', { auth: { token } });
socket.emit('room:join', { kodeRoom: '482193', token });
socket.on('question:show', (soal) => console.log(soal.teks, soal.opsi));
```

Papan Rebut Sawah memakai 25 petak berkoordinat nol sampai empat. Backend menentukan tim yang mendapat giliran dari jumlah petak yang sudah direbut (urutan A, B, C, D), menolak petak yang sudah dimiliki, lalu menyimpan kepemilikan pada tabel `petak_sawah`. Sesi Rebut Sawah menginisialisasi petak kosong saat dibuat; sesi lama akan melengkapinya saat smartboard bergabung.
