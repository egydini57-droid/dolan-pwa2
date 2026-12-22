import jwt from 'jsonwebtoken';

export function optionalAuth(req, _res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (token) {
    try { req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-change-this-secret'); }
    catch { /* public routes may continue; protected routes check req.user */ }
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(401).json({ data: null, pesan: 'Token tidak ada atau tidak memiliki akses' });
    }
    next();
  };
}
