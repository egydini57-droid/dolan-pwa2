import { pool, query } from '../config/db.js';
import * as Opsi from './opsi.model.js';

export async function daftarUntukLatihan(kuisId) {
  const rows = await query('SELECT id,teks,bloom,durasi_detik AS durasiDetik FROM soal WHERE kuis_id=? ORDER BY id', [kuisId]);
  for (const row of rows) row.opsi = await Opsi.daftarUntukSoal(row.id);
  return rows;
}
export async function untukLatihan(soalId, kuisId) {
  const [row] = await query('SELECT id,teks,bloom,pembahasan FROM soal WHERE id=? AND kuis_id=?', [soalId, kuisId]);
  return row || null;
}

export async function kuisMilikGuru(kuisId, guruId) {
  const [kuis] = await query('SELECT id FROM kuis WHERE id=? AND guru_id=?', [kuisId,guruId]);
  return kuis;
}

export async function simpan(data) {
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [created]=await conn.execute('INSERT INTO soal (kuis_id,tipe,teks,bloom,kesulitan,durasi_detik,pembahasan) VALUES (?,?,?,?,?,?,?)',[data.kuisId,data.tipe,data.teks,data.bloom,data.kesulitan,data.durasiDetik,data.pembahasan]);
    for(const opsi of data.opsi) await conn.execute('INSERT INTO opsi (soal_id,huruf,teks,is_kunci) VALUES (?,?,?,?)',[created.insertId,opsi.huruf,opsi.teks,Boolean(opsi.kunci)]);
    await conn.commit();
    return {id:created.insertId,kuisId:data.kuisId,teks:data.teks,tipe:data.tipe === 'pg' ? 'pilihan_ganda' : data.tipe === 'bs' ? 'benar_salah' : data.tipe,bloom:data.bloom,kesulitan:data.kesulitan,durasiDetik:data.durasiDetik,pembahasan:data.pembahasan,opsi:data.opsi};
  } catch(error) { await conn.rollback(); throw error; } finally { conn.release(); }
}

export async function soalMilikGuru(soalId,guruId) {
  const [soal]=await query('SELECT s.id FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE s.id=? AND k.guru_id=?',[soalId,guruId]);
  return soal;
}

export async function ubahSoal(id,data) {
  const conn=await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('UPDATE soal SET tipe=?,teks=?,bloom=?,kesulitan=?,durasi_detik=?,pembahasan=? WHERE id=?',[data.tipe,data.teks,data.bloom,data.kesulitan,data.durasiDetik,data.pembahasan,id]);
    await conn.execute('DELETE FROM opsi WHERE soal_id=?',[id]);
    for(const opsi of data.opsi) await conn.execute('INSERT INTO opsi (soal_id,huruf,teks,is_kunci) VALUES (?,?,?,?)',[id,opsi.huruf,opsi.teks,Boolean(opsi.kunci)]);
    await conn.commit();
  } catch(error) { await conn.rollback(); throw error; } finally { conn.release(); }
}

export async function hapusSoal(id,guruId) {
  const [result]=await pool.execute('DELETE s FROM soal s JOIN kuis k ON k.id=s.kuis_id WHERE s.id=? AND k.guru_id=?',[id,guruId]);
  return result.affectedRows>0;
}
