import { Router } from 'express';
import { buat, daftar, daftarSiswa, hapus, tambahSiswa, ubah } from '../controllers/kelas.controller.js';

const router = Router();
router.get('/', daftar);
router.post('/', buat);
router.put('/:id', ubah);
router.delete('/:id', hapus);
router.get('/:id/siswa', daftarSiswa);
router.post('/:id/siswa', tambahSiswa);
export default router;
