import { requireRole } from './auth.js';

export const authSiswa = requireRole('siswa');
