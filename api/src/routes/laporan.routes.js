import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import { laporanKelas } from '../controllers/laporan.controller.js';
const router = Router();
router.use(authGuru);
router.get('/kelas/:id', laporanKelas);
export default router;
