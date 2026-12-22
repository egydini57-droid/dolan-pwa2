import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as Guru from '../models/guru.model.js';
import * as Smartboard from '../models/smartboard.model.js';

export const tokenFor = (payload) => jwt.sign(payload, process.env.JWT_SECRET || 'dev-only-change-this-secret', { expiresIn: '12h' });

export async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ data: null, pesan: 'Email dan kata sandi wajib diisi' });
  const guru = await Guru.byEmail(email);
  if (!guru || !(await bcrypt.compare(password, guru.password_hash))) return res.status(401).json({ data: null, pesan: 'Email atau kata sandi salah' });
  const { password_hash: _hash, ...profil } = guru;
  res.json({ data: { token: tokenFor({ id: guru.id, role: 'guru', email: guru.email }), guru: profil }, pesan: 'Berhasil masuk' });
}

export async function pairing(req, res) {
  const kodePairing = `SB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const data = await Smartboard.buat(req.user.id, String(req.body.nama || 'Smartboard kelas').trim(), kodePairing);
  res.status(201).json({ data, pesan: 'Smartboard berhasil dipasangkan' });
}
