import jwt from 'jsonwebtoken';
import { pool, query } from '../config/db.js';
import { EVENTS as E } from './events.js';

const TEAMS = ['A', 'B', 'C', 'D'];
const room = (id) => `sesi:${id}`;
const active = new Map();
const sendError = (socket, pesan) => socket.emit(E.SERVER_ERROR, { pesan });
const nextTeam = (claimedCount) => claimedCount >= 25 ? null : TEAMS[claimedCount % TEAMS.length];

async function ensureSawahPlots(sesiId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('SELECT id FROM sesi WHERE id=? FOR UPDATE', [sesiId]);
    for (let baris = 0; baris < 5; baris += 1) {
      for (let kolom = 0; kolom < 5; kolom += 1) {
        const [exists] = await conn.execute('SELECT id FROM petak_sawah WHERE sesi_id=? AND baris=? AND kolom=? LIMIT 1', [sesiId, baris, kolom]);
        if (!exists.length) await conn.execute('INSERT INTO petak_sawah (sesi_id,baris,kolom,nilai,tim_pemilik) VALUES (?,?,?,?,NULL)', [sesiId, baris, kolom, [100, 200, 300, 500][(baris + kolom) % 4]]);
      }
    }
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

async function sawahState(sesiId) {
  await ensureSawahPlots(sesiId);
  const petak = await query('SELECT baris,kolom,nilai,tim_pemilik AS timPemilik FROM petak_sawah WHERE sesi_id=? ORDER BY baris,kolom', [sesiId]);
  const claimedCount = petak.filter((item) => item.timPemilik !== null).length;
  return { petak, timGiliran: nextTeam(claimedCount), jumlahTerkuasai: claimedCount };
}

function questionPayload(state) {
  const item = state.soal[state.index];
  return {
    nomor: state.index + 1,
    total: state.soal.length,
    id: item.id,
    teks: item.teks,
    bloom: item.bloom,
    opsi: item.opsi,
    durasiDetik: item.durasiDetik,
  };
}

export function registerRealtime(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next();
    try {
      socket.data.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-change-this-secret');
      return next();
    } catch {
      return next(new Error('Token tidak valid'));
    }
  });

  io.on('connection', (socket) => {
    socket.on(E.ROOM_JOIN, async ({ kodeRoom, token } = {}) => {
      try {
        if (!socket.data.user && token) {
          try { socket.data.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-change-this-secret'); }
          catch { return sendError(socket, 'Token tidak valid'); }
        }
        if (!socket.data.user) return sendError(socket, 'Token diperlukan');
        const [sesi] = await query('SELECT id,guru_id,kelas_id,kuis_id,nama,kode_room AS kodeRoom,status,template FROM sesi WHERE kode_room=?', [String(kodeRoom || '').trim()]);
        const user = socket.data.user;
        if (!sesi) return sendError(socket, 'Kode room tidak ditemukan');
        if (sesi.status === 'selesai') return sendError(socket, 'Sesi ini sudah selesai');
        if (user.role === 'guru' && Number(user.id) !== Number(sesi.guru_id)) return sendError(socket, 'Guru tidak memiliki sesi ini');

        let participantTeam = null;
        let jumlahPeserta = 0;
        if (user.role === 'siswa') {
          if (Number(user.kelasId) !== Number(sesi.kelas_id)) return sendError(socket, 'Siswa bukan anggota kelas sesi ini');
          const [student] = await query('SELECT id,tim_default AS tim FROM siswa WHERE id=? AND kelas_id=?', [user.id, sesi.kelas_id]);
          if (!student) return sendError(socket, 'Akun siswa tidak ditemukan di kelas sesi ini');
          await query('INSERT INTO peserta_sesi (sesi_id,siswa_id,tim) VALUES (?,?,?) ON DUPLICATE KEY UPDATE siswa_id=VALUES(siswa_id)', [sesi.id, user.id, student.tim]);
          const [participant] = await query('SELECT tim FROM peserta_sesi WHERE sesi_id=? AND siswa_id=?', [sesi.id, user.id]);
          participantTeam = participant?.tim || student.tim;
          socket.data.tim = participantTeam;
          const [{ total }] = await query('SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id=?', [sesi.id]);
          jumlahPeserta = Number(total);
        } else if (user.role !== 'guru') {
          return sendError(socket, 'Peran tidak dapat bergabung');
        }

        socket.join(room(sesi.id));
        socket.data.sesiId = sesi.id;
        socket.data.sesi = sesi;
        if (user.role === 'siswa') {
          const [student] = await query('SELECT nama FROM siswa WHERE id=?', [user.id]);
          io.to(room(sesi.id)).emit(E.ROOM_PLAYER_JOINED, { nama: student?.nama || 'Siswa', tim: participantTeam });
        }

        socket.emit(E.ROOM_JOINED, { sesiId: sesi.id, kodeRoom: sesi.kodeRoom, nama: sesi.nama, status: sesi.status, template: sesi.template, tim: participantTeam });
        if (user.role === 'guru') {
          const [{ total }] = await query('SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id=?', [sesi.id]);
          jumlahPeserta = Number(total);
        }
        const state = active.get(sesi.id);
        io.to(room(sesi.id)).emit(E.ANSWER_COUNT, { sudah: state?.pending.length || 0, total: jumlahPeserta });

        if (sesi.template === 'rebut_sawah') socket.emit(E.SAWAH_STATE, await sawahState(sesi.id));
        if (state) {
          if (state.soal.length) socket.emit(E.QUESTION_SHOW, questionPayload(state));
        }
      } catch (error) {
        console.error('Socket room:join gagal:', error);
        sendError(socket, 'Gagal bergabung ke room');
      }
    });

    socket.on(E.GAME_START, async ({ sesiId } = {}) => {
      try {
        const sesi = socket.data.sesi;
        if (!sesi || socket.data.user.role !== 'guru') return sendError(socket, 'Hanya guru sesi yang dapat memulai');
        if (sesiId != null && Number(sesiId) !== Number(sesi.id)) return sendError(socket, 'Sesi tidak cocok dengan room');
        const [storedSession] = await query('SELECT status FROM sesi WHERE id=?', [sesi.id]);
        if (!storedSession || storedSession.status === 'selesai') return sendError(socket, 'Sesi ini sudah selesai');
        if (active.has(sesi.id)) {
          const state = active.get(sesi.id);
          if (state.soal.length) socket.emit(E.QUESTION_SHOW, questionPayload(state));
          return;
        }
        if (!sesi.kuis_id) return sendError(socket, 'Sesi belum memiliki kuis');

        const soal = await query('SELECT id,teks,bloom,durasi_detik AS durasiDetik,pembahasan FROM soal WHERE kuis_id=? ORDER BY id', [sesi.kuis_id]);
        if (!soal.length) return sendError(socket, 'Kuis belum memiliki soal');
        for (const item of soal) {
          item.opsi = await query('SELECT id,huruf,teks FROM opsi WHERE soal_id=? ORDER BY huruf', [item.id]);
          const [key] = await query('SELECT id FROM opsi WHERE soal_id=? AND is_kunci=1 LIMIT 1', [item.id]);
          item.kunciId = key?.id;
          if (!item.opsi.length || !item.kunciId) return sendError(socket, `Soal ${item.id} belum memiliki opsi dan kunci jawaban`);
        }

        if (sesi.template === 'rebut_sawah') io.to(room(sesi.id)).emit(E.SAWAH_STATE, await sawahState(sesi.id));
        await query("UPDATE sesi SET status='berlangsung',mulai_at=COALESCE(mulai_at,NOW()) WHERE id=?", [sesi.id]);
        const state = { soal, index: 0, pending: [], template: sesi.template };
        active.set(sesi.id, state);
        io.to(room(sesi.id)).emit(E.QUESTION_SHOW, questionPayload(state));
      } catch (error) {
        console.error('Socket game:start gagal:', error);
        sendError(socket, 'Gagal memulai game');
      }
    });

    socket.on(E.ANSWER_SUBMIT, async ({ soalId, opsiId, opsi, waktuMs = 0 } = {}) => {
      const sesi = socket.data.sesi;
      const state = sesi && active.get(sesi.id);
      const user = socket.data.user;
      if (!sesi || user.role !== 'siswa' || !state) return sendError(socket, 'Sesi belum berjalan');
      const current = state.soal[state.index];
      if (soalId != null && Number(soalId) !== Number(current.id)) return sendError(socket, 'Soal sudah berganti');
      const submittedOption = opsiId ?? (typeof opsi === 'object' && opsi !== null ? opsi.id ?? opsi.huruf : opsi);
      const selected = current.opsi.find((item) => Number(item.id) === Number(submittedOption) || item.huruf === String(submittedOption || '').toUpperCase());
      if (!selected) return sendError(socket, 'Pilihan jawaban tidak valid');
      if (state.pending.some((answer) => Number(answer.siswaId) === Number(user.id))) return sendError(socket, 'Jawaban sudah diterima');

      state.pending.push({ socketId: socket.id, siswaId: user.id, selectedId: selected.id, waktuMs: Math.max(0, Number(waktuMs) || 0) });
      const [{ total }] = await query('SELECT COUNT(*) AS total FROM peserta_sesi WHERE sesi_id=?', [sesi.id]);
      io.to(room(sesi.id)).emit(E.ANSWER_COUNT, { sudah: state.pending.length, total: Number(total) });
    });

    socket.on(E.ANSWER_REVEAL, async ({ soalId } = {}) => {
      const sesi = socket.data.sesi;
      const state = sesi && active.get(sesi.id);
      if (!sesi || socket.data.user.role !== 'guru' || !state) return sendError(socket, 'Tidak dapat membuka jawaban');
      const current = state.soal[state.index];
      if (soalId && Number(soalId) !== Number(current.id)) return sendError(socket, 'Soal tidak cocok');
      for (const answer of state.pending) {
        const benar = Number(answer.selectedId) === Number(current.kunciId);
        const poin = benar ? Math.max(100, 300 - Math.floor(answer.waktuMs / 1000) * 5) : 0;
        await query('INSERT INTO jawaban (siswa_id,soal_id,opsi_id,sesi_id,benar,waktu_ms) VALUES (?,?,?,?,?,?)', [answer.siswaId, current.id, answer.selectedId, sesi.id, benar, answer.waktuMs]);
        await query('UPDATE peserta_sesi SET poin=poin+? WHERE sesi_id=? AND siswa_id=?', [poin, sesi.id, answer.siswaId]);
        io.to(answer.socketId).emit(E.ANSWER_RESULT, { benar, poin, kunci: current.opsi.find((item) => Number(item.id) === Number(current.kunciId))?.huruf, pembahasan: current.pembahasan });
      }
      const leaderboard = await query('SELECT sw.nama,p.tim,p.poin FROM peserta_sesi p JOIN siswa sw ON sw.id=p.siswa_id WHERE p.sesi_id=? ORDER BY p.poin DESC,sw.nama', [sesi.id]);
      io.to(room(sesi.id)).emit(E.LEADERBOARD_UPDATE, leaderboard);
      io.to(room(sesi.id)).emit(E.ANSWER_REVEALED, { soalId: current.id, kunci: current.opsi.find((item) => Number(item.id) === Number(current.kunciId))?.huruf });
      state.pending = [];
    });

    socket.on(E.QUESTION_NEXT, async () => {
      const sesi = socket.data.sesi;
      const state = sesi && active.get(sesi.id);
      if (!sesi || socket.data.user.role !== 'guru' || !state) return sendError(socket, 'Tidak dapat lanjut ke soal berikutnya');
      if (state.pending.length) return sendError(socket, 'Buka jawaban terlebih dahulu sebelum lanjut');
      state.index += 1;
      if (state.index >= state.soal.length) {
        await query("UPDATE sesi SET status='selesai',selesai_at=NOW() WHERE id=?", [sesi.id]);
        const leaderboard = await query('SELECT sw.nama,p.tim,p.poin FROM peserta_sesi p JOIN siswa sw ON sw.id=p.siswa_id WHERE p.sesi_id=? ORDER BY p.poin DESC,sw.nama', [sesi.id]);
        let juara = null;
        if (sesi.template === 'rebut_sawah') {
          const owners = await query('SELECT tim_pemilik AS tim,COUNT(*) AS jumlah FROM petak_sawah WHERE sesi_id=? AND tim_pemilik IS NOT NULL GROUP BY tim_pemilik ORDER BY jumlah DESC', [sesi.id]);
          if (owners.length && (owners.length === 1 || Number(owners[0].jumlah) > Number(owners[1].jumlah))) juara = owners[0].tim;
        }
        io.to(room(sesi.id)).emit(E.GAME_END, { juara, skorAkhir: leaderboard });
        active.delete(sesi.id);
        return;
      }
      io.to(room(sesi.id)).emit(E.QUESTION_SHOW, questionPayload(state));
    });

    socket.on(E.SAWAH_PICK, async ({ baris, kolom } = {}) => {
      const sesi = socket.data.sesi;
      const user = socket.data.user;
      if (!sesi || user.role !== 'siswa') return sendError(socket, 'Hanya siswa yang dapat memilih petak');
      if (sesi.template !== 'rebut_sawah') return sendError(socket, 'Sesi ini bukan Rebut Sawah');
      if (!active.has(sesi.id)) return sendError(socket, 'Rebut Sawah belum dimulai');
      const row = Number(baris);
      const column = Number(kolom);
      if (!Number.isInteger(row) || !Number.isInteger(column) || row < 0 || row > 4 || column < 0 || column > 4) return sendError(socket, 'Koordinat petak harus bernilai 0 sampai 4');

      const conn = await pool.getConnection();
      let update;
      try {
        await conn.beginTransaction();
        const [lockedSession] = await conn.execute('SELECT id,status,template FROM sesi WHERE id=? FOR UPDATE', [sesi.id]);
        if (!lockedSession || lockedSession.status !== 'berlangsung' || lockedSession.template !== 'rebut_sawah') {
          await conn.rollback();
          return sendError(socket, 'Sesi Rebut Sawah tidak sedang berjalan');
        }
        const [participant] = await conn.execute('SELECT tim FROM peserta_sesi WHERE sesi_id=? AND siswa_id=? FOR UPDATE', [sesi.id, user.id]);
        if (!participant) {
          await conn.rollback();
          return sendError(socket, 'Siswa belum bergabung ke sesi');
        }
        const [countRows] = await conn.execute('SELECT COUNT(*) AS jumlah FROM petak_sawah WHERE sesi_id=? AND tim_pemilik IS NOT NULL', [sesi.id]);
        const claimedCount = Number(countRows[0].jumlah);
        const expectedTeam = nextTeam(claimedCount);
      if (!expectedTeam) {
          await conn.rollback();
          return sendError(socket, 'Semua petak sudah direbut');
        }
        if (participant.tim !== expectedTeam) {
          await conn.rollback();
          return sendError(socket, `Belum giliran tim ${participant.tim}. Giliran sekarang tim ${expectedTeam}.`);
        }
        const [plots] = await conn.execute('SELECT id,nilai,tim_pemilik FROM petak_sawah WHERE sesi_id=? AND baris=? AND kolom=? LIMIT 1 FOR UPDATE', [sesi.id, row, column]);
        if (!plots.length) {
          await conn.rollback();
          return sendError(socket, 'Petak tidak ditemukan');
        }
        if (plots[0].tim_pemilik !== null) {
          await conn.rollback();
          return sendError(socket, 'Petak sudah direbut tim lain');
        }
        await conn.execute('UPDATE petak_sawah SET tim_pemilik=? WHERE id=? AND tim_pemilik IS NULL', [participant.tim, plots[0].id]);
        update = {
          petak: { baris: row, kolom: column, nilai: Number(plots[0].nilai) || 1, timPemilik: participant.tim },
          timGiliran: nextTeam(claimedCount + 1),
          jumlahTerkuasai: claimedCount + 1,
        };
        await conn.commit();
      } catch (error) {
        await conn.rollback();
        console.error('Socket sawah:pick gagal:', error);
        return sendError(socket, 'Gagal menyimpan petak');
      } finally {
        conn.release();
      }
      io.to(room(sesi.id)).emit(E.SAWAH_UPDATE, update);
    });
  });
}
