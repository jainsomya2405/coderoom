import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthRequest } from '../types';

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    // Try cookie first, then fall back to Bearer header
    const token = req.cookies?.token ||
        req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
        req.user = { id: decoded.id, email: '', name: '' };
        next();
    } catch {
        res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
}