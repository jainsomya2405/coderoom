// Shared TypeScript types for frontend — mirrors backend types

export type SupportedLanguage =
    | 'javascript' | 'typescript' | 'python'
    | 'java' | 'cpp' | 'csharp' | 'go' | 'rust';

export interface IUser {
    _id: string;
    email: string;
    name: string;
    createdAt: string;
}

export interface IRoom {
    _id: string;
    title: string;
    code: string;
    language: SupportedLanguage;
    createdBy: string;
    candidateName?: string;
    isActive: boolean;
    createdAt: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string;
}

// Socket event types — mirrors backend/src/socket/events.ts
export interface SocketEvents {
    code: string;
    senderId: string;
    language: SupportedLanguage;
    userId: string;
    name: string;
}