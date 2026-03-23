import { Response } from 'express';
import { Session } from '../models/session.model';
import { Room } from '../models/room.model';
import type { AuthRequest } from '../types';

// Save a completed session
export async function saveSession(req: AuthRequest, res: Response) {
    try {
        const { roomId, candidateName, language, finalCode, notes, ratings, aiFeedback } = req.body;

        const room = await Room.findById(roomId);
        if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

        // Mark room as completed
        room.status = 'completed';
        await room.save();

        const session = await Session.create({
            roomId,
            roomTitle: room.title,
            roomCode: room.code,
            interviewerId: req.user!.id,
            candidateName: candidateName ?? 'Anonymous',
            language,
            finalCode,
            notes,
            ratings,
            aiFeedback,
        });

        res.status(201).json({ success: true, data: session });
    } catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

// Get all sessions for logged-in interviewer
export async function getMySessions(req: AuthRequest, res: Response) {
    const sessions = await Session
        .find({ interviewerId: req.user!.id })
        .sort({ endedAt: -1 })
        .limit(50)
        .lean();
    res.json({ success: true, data: sessions });
}

// Get single session detail
export async function getSessionById(req: AuthRequest, res: Response) {
    const session = await Session.findOne({
        _id: req.params.id,
        interviewerId: req.user!.id   // only own sessions
    }).lean();
    if (!session) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: session });
}