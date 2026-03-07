import { Request } from 'express';

// Extend Express Request to include authenticated user
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        name: string;
    };
}

// Socket.io event types — discriminated union
export type SocketEvent =
    | { type: 'CODE_CHANGE'; payload: { code: string; language: string } }
    | { type: 'CURSOR_MOVE'; payload: { line: number; column: number; userId: string } }
    | { type: 'USER_JOINED'; payload: { userId: string; name: string } }
    | { type: 'USER_LEFT'; payload: { userId: string } };

// API response wrapper — consistent shape
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
    errors?: string[];
}

// Room status type
export type RoomStatus = 'waiting' | 'active' | 'completed';