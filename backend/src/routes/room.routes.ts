import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
    createRoom,
    getRooms,
    getRoomById,
    deleteRoom,
    saveNotes,
} from '../controllers/room.controller';

const router = Router();

router.get('/', requireAuth, getRooms);
router.post('/', requireAuth, createRoom);
router.get('/:id', requireAuth, getRoomById);
router.delete('/:id', requireAuth, deleteRoom);
router.put('/:id/notes', requireAuth, saveNotes);
export default router;