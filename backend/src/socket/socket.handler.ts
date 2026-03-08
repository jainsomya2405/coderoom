import { Server, Socket } from 'socket.io';
import { Room } from '../models/room.model';
import type { SocketEvent } from '../types';

export function initSocketHandlers(io: Server): void {

    io.on('connection', (socket: Socket) => {
        console.log(`🔌 Socket connected: ${socket.id}`);

        // ── Join a room ──
        socket.on('join-room', async ({ roomCode, userId, userName }: {
            roomCode: string; userId: string; userName: string;
        }) => {
            const room = await Room.findOne({ code: roomCode });
            if (!room) {
                socket.emit('error', { message: 'Room not found' });
                return;
            }

            // Join the Socket.io room
            socket.join(roomCode);

            // Send current code snapshot to the new joiner
            socket.emit('room-state', {
                code: room.currentCode,
                language: room.language
            });

            // Notify everyone else
            socket.to(roomCode).emit('user-joined', { userId, userName });
            console.log(`👤 ${userName} joined room ${roomCode}`);
        });

        // ── Code change broadcast ──
        socket.on('code-change', async ({ roomCode, code, language }: {
            roomCode: string; code: string; language: string;
        }) => {
            // Broadcast to everyone in room EXCEPT sender
            socket.to(roomCode).emit('code-update', { code, language });

            // Persist to DB (debounced on frontend, so this is max every 300ms)
            await Room.updateOne({ code: roomCode }, { currentCode: code, language });
        });

        // ── Leave room ──
        socket.on('leave-room', ({ roomCode, userId }: { roomCode: string; userId: string }) => {
            socket.leave(roomCode);
            socket.to(roomCode).emit('user-left', { userId });
        });

        socket.on('disconnect', () => {
            console.log(`❌ Socket disconnected: ${socket.id}`);
        });
    });
}