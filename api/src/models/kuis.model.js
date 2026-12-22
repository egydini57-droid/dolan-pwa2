import { query } from '../config/db.js';

export function siapUntukKelasSiswa(siswaId) {
  return query("SELECT k.id,k.judul,k.mapel,k.bab,COUNT(s.id) AS jumlahSoal FROM kuis k LEFT JOIN soal s ON s.kuis_id=k.id JOIN siswa sw ON sw.id=? JOIN kelas kl ON kl.id=sw.kelas_id WHERE (k.kelas_sasaran='' OR k.kelas_sasaran=kl.nama) AND k.status='siap' GROUP BY k.id ORDER BY k.id DESC", [siswaId]);
}
export async function siapUntukSiswa(kuisId, siswaId) {
  const [row] = await query("SELECT k.id FROM kuis k JOIN siswa sw ON sw.id=? JOIN kelas c ON c.id=sw.kelas_id WHERE k.id=? AND k.status='siap' AND (k.kelas_sasaran='' OR k.kelas_sasaran=c.nama)", [siswaId, kuisId]);
  return row || null;
}

export function daftar(guruId) {
  return query(`SELECT k.id,k.judul,k.mapel,k.bab,k.kelas_sasaran AS kelasSasaran,k.status,
    COUNT(s.id) AS jumlahSoal FROM kuis k LEFT JOIN soal s ON s.kuis_id=k.id WHERE k.guru_id=? GROUP BY k.id ORDER BY k.id DESC`, [guruId]);
}

export async function buat(guruId, data) {
  const mapel = data.mapel || 'Matematika';
  const bab = data.bab || '';
  const kelasSasaran = data.kelasSasaran || '';
  const status = data.status === 'siap' ? 'siap' : 'draf';
  const result = await query('INSERT INTO kuis (guru_id,judul,mapel,bab,kelas_sasaran,status) VALUES (?,?,?,?,?,?)', [guruId, data.judul, mapel, bab, kelasSasaran, status]);
  return { id: result.insertId, judul: data.judul, mapel, bab, kelasSasaran, status };
}

export async function detail(id, guruId) {
  const [kuis] = await query('SELECT id,judul,mapel,bab,kelas_sasaran AS kelasSasaran,status FROM kuis WHERE id=? AND guru_id=?', [id, guruId]);
  if (!kuis) return null;
  const soal = await query("SELECT id,CASE tipe WHEN 'pg' THEN 'pilihan_ganda' WHEN 'bs' THEN 'benar_salah' ELSE tipe END AS tipe,teks,bloom,kesulitan,durasi_detik AS durasiDetik,pembahasan FROM soal WHERE kuis_id=? ORDER BY id", [kuis.id]);
  for (const item of soal) item.opsi = await query('SELECT id,huruf,teks,is_kunci AS kunci FROM opsi WHERE soal_id=? ORDER BY huruf', [item.id]);
  return { ...kuis, soal };
}

export async function ubah(id, guruId, data) {
  const result = await query('UPDATE kuis SET judul=?,mapel=?,bab=?,kelas_sasaran=?,status=? WHERE id=? AND guru_id=?', [data.judul, data.mapel || 'Matematika', data.bab || '', data.kelasSasaran || '', data.status === 'siap' ? 'siap' : 'draf', id, guruId]);
  return result.affectedRows > 0;
}

export async function hapus(id, guruId) {
  const result = await query('DELETE FROM kuis WHERE id=? AND guru_id=?', [id, guruId]);
  return result.affectedRows > 0;
}
