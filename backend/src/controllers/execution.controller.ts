import { Response } from 'express';
import { executeCode } from '../services/judge0.service';
import type { AuthRequest } from '../types';

export async function runCode(req: AuthRequest, res: Response) {
    try {
        const { code, language, stdin } = req.body;

        if (!code || !language) {
            return res.status(400).json({
                success: false,
                message: 'code and language are required',
            });
        }

        const result = await executeCode(code, language, stdin ?? '');
        res.json({ success: true, data: result });

    } catch (err: any) {
        console.error('Judge0 error:', err?.message);
        res.status(500).json({
            success: false,
            message: 'Execution failed — is Judge0 running? Try: docker compose up -d'
        });
    }
}