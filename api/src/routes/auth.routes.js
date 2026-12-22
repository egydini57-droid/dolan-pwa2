import { Router } from 'express';
import { login, pairing } from '../controllers/auth.controller.js';
import { requireRole } from '../middleware/auth.js';

const router = Router();
router.post('/login', login);
router.post('/pairing', requireRole('guru'), pairing);
export default router;
