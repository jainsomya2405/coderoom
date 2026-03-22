// Typed event maps — no magic strings scattered around
// Both client and server use these same types

export interface ServerToClientEvents {
    'code:update': (payload: { code: string; senderId: string }) => void;
    'language:change': (language: string) => void;
    'participant:joined': (participant: { id: string; name: string }) => void;
    'participant:left': (participantId: string) => void;
    'cursor:update': (payload: { userId: string; line: number; column: number }) => void;
    'execution:result': (result: { stdout: string; stderr: string; time: string }) => void;
    'error': (message: string) => void;
}

export interface ClientToServerEvents {
    'room:join': (payload: { roomId: string; name: string }) => void;
    'room:leave': (roomId: string) => void;
    'code:change': (payload: { roomId: string; code: string }) => void;
    'language:change': (payload: { roomId: string; language: string }) => void;
    'cursor:move': (payload: { roomId: string; line: number; column: number }) => void;
    'code:execute': (payload: { roomId: string; code: string; language: string }) => void;
}