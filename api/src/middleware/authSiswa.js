import jwt from 'jsonwebtoken';

export function authSiswa(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ data: null, pesan: 'Token siswa diperlukan' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'siswa') throw new Error('Role token tidak sesuai');
    req.siswa = { id: payload.sub, ...payload };
    return next();
  } catch {
    return res.status(401).json({ data: null, pesan: 'Token siswa tidak valid atau kedaluwarsa' });
  }
}
