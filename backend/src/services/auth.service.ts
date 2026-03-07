import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/user.model';
import type { ApiResponse } from '../types';

interface AuthResult {
    user: Pick<IUser, 'id' | 'name' | 'email'>;
    token: string;
}

function signToken(userId: string): string {
    const secret = process.env.JWT_SECRET ?? '';
    const expiresIn = process.env.JWT_EXPIRES_IN ?? '7d';
    return jwt.sign(
        { id: userId },
        secret as jwt.Secret,
        { expiresIn } as jwt.SignOptions
    );
}

export async function registerUser(
    name: string, email: string, password: string
): Promise<ApiResponse<AuthResult>> {

    const existing = await User.findOne({ email });
    if (existing) {
        return { success: false, message: 'Email already in use' };
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user.id);

    return {
        success: true,
        data: { user: { id: user.id, name: user.name, email: user.email }, token }
    };
}

export async function loginUser(
    email: string, password: string
): Promise<ApiResponse<AuthResult>> {

    // Explicitly select password (marked select:false in schema)
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
        return { success: false, message: 'Invalid email or password' };
        // Don't say which one — security best practice
    }

    const token = signToken(user.id);
    return {
        success: true,
        data: { user: { id: user.id, name: user.name, email: user.email }, token }
    };
}