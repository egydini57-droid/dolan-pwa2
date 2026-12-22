import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool, query } from './config/db.js';

const email=(process.env.SEED_TEACHER_EMAIL||'guru@dolanpwa.test').toLowerCase();
const password=process.env.SEED_TEACHER_PASSWORD||'password';
const hash=await bcrypt.hash(password,12);
await query(`INSERT INTO guru (nama,email,password_hash,mapel,sekolah) VALUES ('Guru Demo',?,?, 'Matematika','SMA Nusantara')
ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id),password_hash=VALUES(password_hash)`,[email,hash]);
console.log(`Akun demo siap: ${email}`);
await pool.end();
