import { Router } from 'express';
import { perKelas } from '../controllers/laporan.controller.js';

const router = Router();
router.get('/kelas/:id', perKelas);
export default router;
