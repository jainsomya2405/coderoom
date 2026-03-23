import { Router } from 'express';
import { getAIFeedback } from '../controllers/feedback.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
router.post('/', requireAuth, getAIFeedback);
export default router;