import { Response } from 'express';
import { Room } from '../models/room.model';
import type { AuthRequest } from '../types';
import crypto from 'crypto';

function generateRoomCode(): string {
    return 'ROOM-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

async function getUniqueCode(): Promise<string> {
    for (let i = 0; i < 5; i++) {
        const code = generateRoomCode();
        const exists = await Room.findOne({ code });
        if (!exists) return code;
    }
    return 'ROOM-' + crypto.randomBytes(6).toString('hex').toUpperCase();
}

export async function createRoom(req: AuthRequest, res: Response) {
    try {
        const { title, language = 'javascript', candidateName } = req.body;
        if (!title) return res.status(400).json({ success: false, message: 'title required' });

        const code = await getUniqueCode();

        const room = await Room.create({
            title,
            language,
            candidateName,
            code,
            createdBy: req.user!.id,
            participants: [{
                userId: req.user!.id,
                name: 'Interviewer',
                role: 'interviewer',
                joinedAt: new Date()
            }]
        });
        res.status(201).json({ success: true, data: room });
    } catch (err: any) {
        console.error('createRoom error:', err.message);
        res.status(500).json({ success: false, message: 'Server error', detail: err.message });
    }
}

export async function getRooms(req: AuthRequest, res: Response) {
    try {
        const rooms = await Room.find({ createdBy: req.user!.id }).sort({ createdAt: -1 }).lean();
        res.json({ success: true, data: rooms });
    } catch (err: any) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function getRoomById(req: AuthRequest, res: Response) {
    try {
        const room = await Room.findById(req.params.id).lean();
        if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
        res.json({ success: true, data: room });
    } catch (err: any) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function deleteRoom(req: AuthRequest, res: Response) {
    try {
        await Room.findOneAndDelete({ _id: req.params.id, createdBy: req.user!.id });
        res.json({ success: true, message: 'Room deleted' });
    } catch (err: any) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function saveNotes(req: AuthRequest, res: Response) {
    try {
        const { notes, ratings } = req.body;
        const room = await Room.findOneAndUpdate(
            { _id: req.params.id, createdBy: req.user!.id },
            {
                $set: {
                    'interviewerNotes.text': notes,
                    'interviewerNotes.ratings': ratings,
                    'interviewerNotes.savedAt': new Date(),
                }
            },
            { new: true }
        );
        if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
        res.json({ success: true, message: 'Notes saved' });
    } catch (err: any) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}