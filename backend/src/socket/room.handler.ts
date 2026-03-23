import { Server, Socket } from 'socket.io';
import { ServerToClientEvents, ClientToServerEvents } from './events';
import { Room } from '../models/room.model';

// In-memory store of who's in each room — key: roomId, value: Map of socketId → name
const roomParticipants = new Map<string, Map<string, string>>();

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;
type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>;

export function registerRoomHandlers(io: TypedServer, socket: TypedSocket): void {

    // ─── JOIN ROOM ────────────────────────────────────────
    socket.on('room:join', async ({ roomId, name }) => {
        const room = await Room.findById(roomId);
        if (!room) {
            socket.emit('error', 'Room not found');
            return;
        }

        // Join the Socket.io room
        socket.join(roomId);

        // Track participant in memory
        if (!roomParticipants.has(roomId)) {
            roomParticipants.set(roomId, new Map());
        }
        roomParticipants.get(roomId)!.set(socket.id, name);

        // Tell OTHERS in the room that someone joined
        socket.to(roomId).emit('participant:joined', { id: socket.id, name });

        console.log(`👤 ${name ?? 'Anonymous'} joined room ${roomId}`);
    });

    // ─── CODE CHANGE ──────────────────────────────────────
    socket.on('code:change', async ({ roomId, code }) => {
        // Broadcast to everyone in room EXCEPT the sender
        // sender already has the update in their editor
        socket.to(roomId).emit('code:update', { code, senderId: socket.id });

        // Debounced DB save happens via a separate service
        // We don't await here — fire and forget to keep latency low
        Room.findByIdAndUpdate(roomId, { code }).exec();
    });

    // ─── CURSOR POSITION ──────────────────────────────────
    socket.on('cursor:move', ({ roomId, line, column }) => {
        socket.to(roomId).emit('cursor:update', {
            userId: socket.id, line, column
        });
    });

    // ─── LANGUAGE CHANGE ──────────────────────────────────
    socket.on('language:change', ({ roomId, language }) => {
        socket.to(roomId).emit('language:change', language);
        Room.findByIdAndUpdate(roomId, { language }).exec();
    });

    // ─── DISCONNECT ───────────────────────────────────────
    socket.on('disconnecting', () => {
        // socket.rooms includes all rooms this socket is in
        socket.rooms.forEach(roomId => {
            if (roomId === socket.id) return; // skip own room

            roomParticipants.get(roomId)?.delete(socket.id);
            socket.to(roomId).emit('participant:left', socket.id);
        });
    });
}