import { Router } from 'express';
import { hapus, ubah } from '../controllers/siswa.controller.js';

const router = Router();
router.put('/:id', ubah);
router.delete('/:id', hapus);
export default router;
