import { Router } from 'express';
import { saveSession, getMySessions, getSessionById } from '../controllers/session.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.post('/', requireAuth, saveSession);
router.get('/', requireAuth, getMySessions);
router.get('/:id', requireAuth, getSessionById);
export default router;