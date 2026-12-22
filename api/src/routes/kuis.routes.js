import { Router } from 'express';
import { buat, daftar, detail, hapus, ubah } from '../controllers/kuis.controller.js';

const router = Router();
router.get('/', daftar);
router.post('/', buat);
router.get('/:id', detail);
router.put('/:id', ubah);
router.delete('/:id', hapus);
export default router;
