import { Router } from 'express';
import { authGuru } from '../middleware/authGuru.js';
import * as controller from '../controllers/siswa.controller.js';
const router = Router();
router.use(authGuru);
router.put('/:id', controller.ubah);
router.delete('/:id', controller.hapus);
export default router;
