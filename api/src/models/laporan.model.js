import { query } from '../config/db.js';

export async function perKelas(id, guruId) {
  const [kelas] = await query('SELECT id,nama FROM kelas WHERE id=? AND guru_id=?', [id, guruId]);
  if (!kelas) return null;
  const akurasiBloom = await query(`SELECT q.bloom,COUNT(j.id) AS jumlahJawaban,ROUND(AVG(j.benar)*100) AS persenBenar
    FROM jawaban j JOIN soal q ON q.id=j.soal_id JOIN siswa sw ON sw.id=j.siswa_id
    WHERE sw.kelas_id=? GROUP BY q.bloom ORDER BY q.bloom`, [id]);
  return { kelas, akurasiBloom };
}
