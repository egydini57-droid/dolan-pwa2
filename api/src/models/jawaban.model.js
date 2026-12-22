import { query } from '../config/db.js';

export async function simpan(data) {
  await query('INSERT INTO jawaban (siswa_id,soal_id,opsi_id,latihan_id,benar,waktu_ms,yakin,isian) VALUES (?,?,?,?,?,?,?,?)', [data.siswaId, data.soalId, data.opsiId, data.latihanId, Boolean(data.benar), data.waktuMs, ['ragu','cukup','yakin'].includes(data.yakin) ? data.yakin : null, data.isian || null]);
}
export async function hitungLatihan(latihanId) {
  const [[{ answered }], [{ total }]] = await Promise.all([
    query('SELECT COUNT(*) AS answered FROM jawaban WHERE latihan_id=?', [latihanId]),
    query('SELECT COUNT(*) AS total FROM soal WHERE kuis_id=(SELECT kuis_id FROM latihan WHERE id=?)', [latihanId]),
  ]);
  return { answered: Number(answered), total: Number(total) };
}
export async function jumlahBenar(latihanId) {
  const [row] = await query('SELECT COUNT(*) AS correct FROM jawaban WHERE latihan_id=? AND benar=1', [latihanId]);
  return Number(row.correct);
}
export function akurasiBloom(latihanId) { return query('SELECT s.bloom,COUNT(j.id) AS jumlahJawaban,ROUND(AVG(j.benar)*100) AS persenBenar FROM jawaban j JOIN soal s ON s.id=j.soal_id WHERE j.latihan_id=? GROUP BY s.bloom ORDER BY s.bloom', [latihanId]); }
export function jawabanSalah(latihanId) { return query('SELECT s.id,s.teks,s.bloom,s.pembahasan FROM jawaban j JOIN soal s ON s.id=j.soal_id WHERE j.latihan_id=? AND j.benar=0', [latihanId]); }
