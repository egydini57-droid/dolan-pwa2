import { Router } from 'express';
import { buat, daftar, hapus, ubah } from '../controllers/sesi.controller.js';

const router = Router();
router.get('/', daftar);
router.post('/', buat);
router.put('/:id', ubah);
router.delete('/:id', hapus);
export default router;
