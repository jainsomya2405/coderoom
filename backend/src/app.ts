import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes';
import executionRoutes from './routes/execution.routes';

const app: Application = express();

// Security middleware — helmet sets secure HTTP headers
app.use(helmet());

// CORS — only allow our Angular app
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true
}));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests, please try again later.'
});
app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/execute', executionRoutes);

// Health check endpoint
app.get('/health', (_, res) => res.json({ status: 'ok' }));

export default app;