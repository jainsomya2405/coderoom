import { Schema, model, Document, Types } from 'mongoose';

export interface ISession extends Document {
    roomId: Types.ObjectId;
    roomTitle: string;
    roomCode: string;
    interviewerId: Types.ObjectId;
    candidateName: string;
    language: string;
    finalCode: string;
    notes: string;
    ratings: {
        communication: number;
        problemSolving: number;
        codeQuality: number;
    };
    aiFeedback?: {
        overallScore: number;
        timeComplexity: string;
        spaceComplexity: string;
        summary: string;
    };
    endedAt: Date;
}

const sessionSchema = new Schema<ISession>(
    {
        roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
        roomTitle: { type: String, required: true },
        roomCode: { type: String, required: true },
        interviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        candidateName: { type: String, default: 'Anonymous' },
        language: { type: String, required: true },
        finalCode: { type: String, default: '' },
        notes: { type: String, default: '' },
        ratings: {
            communication: { type: Number, default: 3 },
            problemSolving: { type: Number, default: 3 },
            codeQuality: { type: Number, default: 3 },
        },
        aiFeedback: {
            overallScore: Number,
            timeComplexity: String,
            spaceComplexity: String,
            summary: String,
        },
        endedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

// Index: interviewer can list their sessions sorted by date
sessionSchema.index({ interviewerId: 1, endedAt: -1 });

export const Session = model<ISession>('Session', sessionSchema);