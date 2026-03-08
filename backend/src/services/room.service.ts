import crypto from 'crypto';
import { Room } from '../models/room.model';

function generateRoomCode(): string {
    return 'ROOM-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

export async function createRoom(title: string, createdBy: string) {
    let code: string;
    let attempts = 0;

    // Ensure uniqueness — retry up to 5 times
    do {
        code = generateRoomCode();
        const exists = await Room.findOne({ code });
        if (!exists) break;
        attempts++;
    } while (attempts < 5);

    return Room.create({
        title, code: code!, createdBy,
        participants: [{ userId: createdBy, role: 'interviewer', joinedAt: new Date() }]
    });
}

export async function getMyRooms(userId: string) {
    return Room.find({ createdBy: userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();  // .lean() returns plain JS objects — faster than Mongoose docs
}

export async function getRoomByCode(code: string) {
    return Room.findOne({ code: code.toUpperCase() }).lean();
}