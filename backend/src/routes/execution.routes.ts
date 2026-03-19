import { Router } from 'express';
import { runCode } from '../controllers/execution.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// POST /api/execute — requires auth
router.post('/', requireAuth, runCode);

export default router;