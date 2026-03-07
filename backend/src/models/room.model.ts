import { Schema, model, Document, Types } from 'mongoose';
import type { RoomStatus } from '../types';

interface IParticipant {
    userId: Types.ObjectId;
    name: string;
    role: 'interviewer' | 'candidate';
    joinedAt: Date;
}

export interface IRoom extends Document {
    title: string;
    code: string;                 // shareable join code (e.g. "ROOM-X7K2")
    language: string;
    currentCode: string;          // latest editor content
    status: RoomStatus;
    createdBy: Types.ObjectId;
    participants: IParticipant[];
    expiresAt: Date;
}

const roomSchema = new Schema<IRoom>(
    {
        title: { type: String, required: true },
        code: { type: String, required: true, unique: true, uppercase: true },
        language: { type: String, default: 'javascript' },
        currentCode: { type: String, default: '' },
        status: { type: String, enum: ['waiting', 'active', 'completed'], default: 'waiting' },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        participants: [{
            userId: { type: Schema.Types.ObjectId, ref: 'User' },
            name: String,
            role: { type: String, enum: ['interviewer', 'candidate'] },
            joinedAt: { type: Date, default: Date.now }
        }],
        expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
    },
    { timestamps: true }
);

// Index for fast lookup by join code
roomSchema.index({ code: 1 });
roomSchema.index({ createdBy: 1, createdAt: -1 });

export const Room = model<IRoom>('Room', roomSchema);