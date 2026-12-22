import { query } from '../config/db.js';

export function daftarUntukSoal(soalId) { return query('SELECT id,huruf,teks FROM opsi WHERE soal_id=? ORDER BY huruf', [soalId]); }
export async function untukSoal(opsiId, soalId) {
  const [opsi] = await query('SELECT id,huruf,teks,is_kunci AS kunci FROM opsi WHERE id=? AND soal_id=?', [opsiId, soalId]);
  return opsi || null;
}
export async function kunci(soalId) {
  const [row] = await query('SELECT huruf,teks FROM opsi WHERE soal_id=? AND is_kunci=1 LIMIT 1', [soalId]);
  return row || null;
}
