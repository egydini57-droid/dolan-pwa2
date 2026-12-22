import { query } from '../config/db.js';

export async function buat(siswaId, kuisId) {
  const result = await query('INSERT INTO latihan (siswa_id,kuis_id) VALUES (?,?)', [siswaId, kuisId]);
  return result.insertId;
}
export async function aktif(id, siswaId) {
  const [row] = await query('SELECT id,kuis_id AS kuisId FROM latihan WHERE id=? AND siswa_id=? AND selesai_at IS NULL', [id, siswaId]);
  return row || null;
}
export async function selesaikan(id, skor) {
  await query('UPDATE latihan SET skor=?,selesai_at=NOW() WHERE id=?', [skor, id]);
}
export async function hasil(id, siswaId) {
  const [row] = await query('SELECT l.id,l.skor,l.mulai_at AS mulaiAt,l.selesai_at AS selesaiAt,k.judul FROM latihan l JOIN kuis k ON k.id=l.kuis_id WHERE l.id=? AND l.siswa_id=?', [id, siswaId]);
  return row || null;
}
