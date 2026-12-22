import { query } from '../config/db.js';

const kodeGabung = () => `KLS-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
export function daftar(guruId) {
  return query(`SELECT k.id,k.nama,k.tahun_ajaran AS tahunAjaran,k.kode_gabung AS kodeGabung,COUNT(s.id) AS jumlahSiswa
    FROM kelas k LEFT JOIN siswa s ON s.kelas_id=k.id WHERE k.guru_id=? GROUP BY k.id ORDER BY k.nama`, [guruId]);
}
export async function buat(guruId, nama, tahunAjaran) {
  const kode = kodeGabung();
  const result = await query('INSERT INTO kelas (guru_id,nama,tahun_ajaran,kode_gabung) VALUES (?,?,?,?)', [guruId, nama, tahunAjaran, kode]);
  return { id: result.insertId, nama, tahunAjaran, kodeGabung: kode, jumlahSiswa: 0 };
}
export async function milikGuru(id, guruId) {
  const [row] = await query('SELECT id FROM kelas WHERE id=? AND guru_id=?', [id, guruId]);
  return row || null;
}
export async function ubah(id, guruId, nama, tahunAjaran) {
  const result = await query('UPDATE kelas SET nama=?, tahun_ajaran=? WHERE id=? AND guru_id=?', [nama, tahunAjaran, id, guruId]);
  return result.affectedRows > 0;
}
export async function hapus(id, guruId) {
  const result = await query('DELETE FROM kelas WHERE id=? AND guru_id=?', [id, guruId]);
  return result.affectedRows > 0;
}
export function siswa(kelasId) {
  return query('SELECT id,nama,nis,tim_default AS tim FROM siswa WHERE kelas_id=? ORDER BY nama', [kelasId]);
}
export async function tambahSiswa(kelasId, data) {
  const result = await query('INSERT INTO siswa (kelas_id,nama,nis,tim_default) VALUES (?,?,?,?)', [kelasId, data.nama, data.nis, data.tim]);
  return { id: result.insertId, kelasId: Number(kelasId), ...data };
}
