import { Router } from 'express';
import { loginGuru } from '../controllers/auth.controller.js';
const router = Router();
router.post('/login', loginGuru);
export default router;
