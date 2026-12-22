import { pool, query } from '../config/db.js';

const roomCode = () => String(Math.floor(100000 + Math.random() * 900000));
export async function aktifUntukKelas(kelasId) {
  const [row] = await query("SELECT id,nama,kode_room AS kodeRoom,status FROM sesi WHERE kelas_id=? AND status='berlangsung' ORDER BY mulai_at DESC LIMIT 1", [kelasId]);
  return row || null;
}
export async function aktifDenganKode(kodeRoom) {
  const [row] = await query("SELECT id,nama,kode_room AS kodeRoom,status,kelas_id AS kelasId FROM sesi WHERE kode_room=? AND status IN ('draf','terjadwal','berlangsung')", [kodeRoom]);
  return row || null;
}
export async function daftar(guruId, status) {
  const params = [guruId];
  let where = 's.guru_id=?';
  if (status) { where += ' AND s.status=?'; params.push(status); }
  return query(`SELECT s.id,s.nama,s.template,s.mode,s.kode_room AS kodeRoom,s.status,s.jadwal,s.mulai_at AS mulaiAt,s.selesai_at AS selesaiAt,k.nama AS kelas,COUNT(DISTINCT p.id) AS peserta
    FROM sesi s JOIN kelas k ON k.id=s.kelas_id LEFT JOIN peserta_sesi p ON p.sesi_id=s.id
    WHERE ${where} GROUP BY s.id ORDER BY s.id DESC`, params);
}
export async function buat(guruId, data) {
  const [kelas] = await query('SELECT id FROM kelas WHERE id=? AND guru_id=?', [data.kelasId, guruId]);
  if (!kelas) return { error: 'Kelas tidak ditemukan' };
  if (data.kuisId) {
    const [kuis] = await query('SELECT id FROM kuis WHERE id=? AND guru_id=?', [data.kuisId, guruId]);
    if (!kuis) return { error: 'Kuis tidak ditemukan' };
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let code;
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const candidate = roomCode();
      const [used] = await conn.execute('SELECT id FROM sesi WHERE kode_room=? LIMIT 1', [candidate]);
      if (!used.length) { code = candidate; break; }
    }
    if (!code) throw new Error('Tidak dapat membuat kode room unik. Coba lagi.');
    const [result] = await conn.execute('INSERT INTO sesi (guru_id,kuis_id,kelas_id,nama,template,mode,kode_room,status,jadwal) VALUES (?,?,?,?,?,?,?,?,?)', [guruId, data.kuisId || null, data.kelasId, data.nama, data.template, data.mode, code, 'terjadwal', data.jadwal || null]);
    const created = { id: result.insertId, nama: data.nama, template: data.template, mode: data.mode, kodeRoom: code, status: 'terjadwal', kelasId: data.kelasId };
    if (data.template === 'rebut_sawah') for (let baris = 0; baris < 5; baris += 1) for (let kolom = 0; kolom < 5; kolom += 1) await conn.execute('INSERT INTO petak_sawah (sesi_id,baris,kolom,nilai,tim_pemilik) VALUES (?,?,?,?,NULL)', [created.id, baris, kolom, [100, 200, 300, 500][(baris + kolom) % 4]]);
    await conn.commit();
    return created;
  } catch (error) { await conn.rollback(); throw error; }
  finally { conn.release(); }
}
export async function ubah(id, guruId, data) {
  const result = await query('UPDATE sesi SET nama=?,status=?,jadwal=? WHERE id=? AND guru_id=?', [data.nama, data.status, data.jadwal || null, id, guruId]);
  return result.affectedRows > 0;
}
export async function hapus(id, guruId) {
  const result = await query('DELETE FROM sesi WHERE id=? AND guru_id=?', [id, guruId]);
  return result.affectedRows > 0;
}
