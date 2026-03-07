import { Response } from 'express';
import { registerUser, loginUser } from '../services/auth.service';
import { User } from '../models/user.model';
import type { AuthRequest } from '../types';

export async function register(req: AuthRequest, res: Response) {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields required' });
        }
        const result = await registerUser(name, email, password);
        return res.status(result.success ? 201 : 400).json(result);
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function login(req: AuthRequest, res: Response) {
    try {
        const { email, password } = req.body;
        const result = await loginUser(email, password);
        return res.status(result.success ? 200 : 401).json(result);
    } catch {
        res.status(500).json({ success: false, message: 'Server error' });
    }
}

export async function getMe(req: AuthRequest, res: Response) {
    const user = await User.findById(req.user?.id).select('-password');
    res.json({ success: true, data: user });
}