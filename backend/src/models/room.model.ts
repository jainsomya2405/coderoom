import { Schema, model, Document, Types } from 'mongoose';
import type { RoomStatus } from '../types';

interface IParticipant {
    userId: Types.ObjectId;
    name: string;
    role: 'interviewer' | 'candidate';
    joinedAt: Date;
}

interface IInterviewerNotes {
    text: string;
    ratings: {
        communication: number;
        problemSolving: number;
        codeQuality: number;
    };
    savedAt?: Date;
}

export interface IRoom extends Document {
    title: string;
    code: string;
    language: string;
    currentCode: string;
    status: RoomStatus;
    createdBy: Types.ObjectId;
    candidateName?: string;
    participants: IParticipant[];
    expiresAt: Date;
    interviewerNotes?: IInterviewerNotes;
}

const roomSchema = new Schema<IRoom>(
    {
        title: { type: String, required: true },
        code: { type: String, required: true, unique: true, uppercase: true },
        language: { type: String, default: 'javascript' },
        currentCode: { type: String, default: '' },
        status: { type: String, enum: ['waiting', 'active', 'completed'], default: 'waiting' },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        candidateName: { type: String },
        participants: [{
            userId: { type: Schema.Types.ObjectId, ref: 'User' },
            name: String,
            role: { type: String, enum: ['interviewer', 'candidate'] },
            joinedAt: { type: Date, default: Date.now }
        }],
        expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
        interviewerNotes: {
            text: { type: String, default: '' },
            ratings: {
                communication: { type: Number, min: 1, max: 5, default: 3 },
                problemSolving: { type: Number, min: 1, max: 5, default: 3 },
                codeQuality: { type: Number, min: 1, max: 5, default: 3 },
            },
            savedAt: { type: Date },
        },
    },
    { timestamps: true }
);

roomSchema.index({ createdBy: 1, createdAt: -1 });

export const Room = model<IRoom>('Room', roomSchema);