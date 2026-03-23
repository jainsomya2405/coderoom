import { Response } from 'express';
import { generateCodeFeedback } from '../services/gemini.service';
import type { AuthRequest } from '../types';

export async function getAIFeedback(req: AuthRequest, res: Response) {
    try {
        const { code, language } = req.body;

        if (!code || !language) {
            return res.status(400).json({ success: false, message: 'code and language required' });
        }

        const feedback = await generateCodeFeedback(code, language);
        res.json({ success: true, data: feedback });

    } catch (err: any) {
        console.error('Gemini error:', err.message);
        res.status(500).json({ success: false, message: 'AI feedback failed' });
    }
}