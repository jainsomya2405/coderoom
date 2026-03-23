import { Response } from 'express';
import { registerUser, loginUser } from '../services/auth.service';
import { User } from '../models/user.model';
import type { AuthRequest } from '../types';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export async function register(req: AuthRequest, res: Response) {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields required' });
        }
        const result = await registerUser(name, email, password);
        if (result.success && result.data) {
            res.cookie('token', result.data.token, COOKIE_OPTIONS);
        }
        return res.status(result.success ? 201 : 400).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function login(req: AuthRequest, res: Response) {
    try {
        const { email, password } = req.body;
        const result = await loginUser(email, password);
        if (result.success && result.data) {
            res.cookie('token', result.data.token, COOKIE_OPTIONS);
        }
        return res.status(result.success ? 200 : 401).json(result);
    } catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function logout(req: AuthRequest, res: Response) {
    res.clearCookie('token');
    res.json({ success: true, message: 'Logged out' });
}

export async function getMe(req: AuthRequest, res: Response) {
    const user = await User.findById(req.user?.id).select('-password');
    res.json({ success: true, data: user });
}