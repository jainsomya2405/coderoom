// Frontend mirror of backend/src/socket/events.ts
// Required by socket.service.ts

import { SupportedLanguage } from './index';

export interface ServerToClientEvents {
    'code:update': (payload: { code: string; senderId: string }) => void;
    'language:change': (language: SupportedLanguage) => void;
    'participant:joined': (participant: { id: string; name: string }) => void;
    'participant:left': (participantId: string) => void;
    'cursor:update': (payload: { userId: string; line: number; column: number }) => void;
    'execution:result': (result: { stdout: string; stderr: string; time: string }) => void;
    'error': (message: string) => void;
}

export interface ClientToServerEvents {
    'room:join': (payload: { roomId: string; userName: string }) => void;
    'room:leave': (roomId: string) => void;
    'code:change': (payload: { roomId: string; code: string }) => void;
    'language:change': (payload: { roomId: string; language: SupportedLanguage }) => void;
    'cursor:move': (payload: { roomId: string; line: number; column: number }) => void;
}