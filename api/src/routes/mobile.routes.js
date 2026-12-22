import { Router } from 'express';
import { masuk, beranda, gabungSesi, daftarLatihan, mulaiLatihan, jawab, hasil, peringkat } from '../controllers/mobile.controller.js';
import { authSiswa } from '../middleware/authSiswa.js';

const router = Router();
router.post('/masuk', masuk);
router.use(authSiswa);
router.get('/beranda', beranda);
router.post('/sesi/gabung', gabungSesi);
router.get('/latihan', daftarLatihan);
router.post('/latihan/:kuisId/mulai', mulaiLatihan);
router.post('/latihan/percobaan/:id/jawab', jawab);
router.get('/latihan/percobaan/:id/hasil', hasil);
router.get('/peringkat', peringkat);
export default router;
