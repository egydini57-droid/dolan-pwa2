import { query } from '../config/db.js';

export async function statistikSiswa(siswaId) {
  const [row] = await query('SELECT COUNT(*) AS sesiDiikuti,COALESCE(SUM(p.poin),0) AS totalPoin FROM peserta_sesi p WHERE p.siswa_id=?', [siswaId]);
  return row;
}
export async function gabung(sesiId, siswaId) {
  await query('INSERT INTO peserta_sesi (sesi_id,siswa_id,tim) SELECT ?,id,tim_default FROM siswa WHERE id=? ON DUPLICATE KEY UPDATE siswa_id=VALUES(siswa_id)', [sesiId, siswaId]);
}
