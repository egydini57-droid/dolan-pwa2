import { Router } from 'express';
import { buatSoal, hapusSoal, ubahSoal } from '../controllers/soal.controller.js';

const router=Router();
router.post('/',buatSoal);
router.put('/:id',ubahSoal);
router.delete('/:id',hapusSoal);
export default router;
