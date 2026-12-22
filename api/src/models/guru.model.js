import { query } from '../config/db.js';

export async function byEmail(email) {
  const [guru] = await query('SELECT id,nama,email,password_hash,mapel,sekolah FROM guru WHERE email=?', [email]);
  return guru || null;
}
