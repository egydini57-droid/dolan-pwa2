import jwt from 'jsonwebtoken';

export function authGuru(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ data: null, pesan: 'Token guru diperlukan' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'guru') throw new Error('Role token tidak sesuai');
    req.guru = { id: payload.sub, ...payload };
    return next();
  } catch {
    return res.status(401).json({ data: null, pesan: 'Token guru tidak valid atau kedaluwarsa' });
  }
}
