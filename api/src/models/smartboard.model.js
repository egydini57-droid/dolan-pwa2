import { query } from '../config/db.js';

export async function buat(guruId, nama, kodePairing) {
  const result = await query('INSERT INTO smartboard (guru_id,nama,kode_pairing) VALUES (?,?,?)', [guruId, nama, kodePairing]);
  return { id: result.insertId, nama, kodePairing };
}
