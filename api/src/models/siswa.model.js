import { query } from '../config/db.js';

export async function byKodeKelasDanNis(kodeKelas, nis) {
  const [row] = await query('SELECT s.id,s.nama,s.nis,s.tim_default AS tim,k.id AS kelasId,k.nama AS kelas FROM siswa s JOIN kelas k ON k.id=s.kelas_id WHERE k.kode_gabung=? AND s.nis=?', [kodeKelas, nis]);
  return row || null;
}
export async function profil(id) {
  const [row] = await query('SELECT s.id,s.nama,s.tim_default AS tim,k.id AS kelasId,k.nama AS kelas FROM siswa s JOIN kelas k ON k.id=s.kelas_id WHERE s.id=?', [id]);
  return row || null;
}
export function peringkatKelas(id) {
  return query('SELECT s.id,s.nama,COALESCE(SUM(p.poin),0) AS poin FROM siswa s LEFT JOIN peserta_sesi p ON p.siswa_id=s.id WHERE s.kelas_id=(SELECT kelas_id FROM siswa WHERE id=?) GROUP BY s.id ORDER BY poin DESC,s.nama LIMIT 50', [id]);
}

export async function ubah(id, guruId, data) {
  const result = await query(`UPDATE siswa s JOIN kelas k ON k.id=s.kelas_id SET s.nama=?,s.nis=?,s.tim_default=? WHERE s.id=? AND k.guru_id=?`, [data.nama, data.nis, data.tim, id, guruId]);
  return result.affectedRows > 0;
}
export async function hapus(id, guruId) {
  const result = await query('DELETE s FROM siswa s JOIN kelas k ON k.id=s.kelas_id WHERE s.id=? AND k.guru_id=?', [id, guruId]);
  return result.affectedRows > 0;
}
