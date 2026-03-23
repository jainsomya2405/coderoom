import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { env } from './config/env';
import { connectDB } from './config/database';

// Route imports
import authRoutes from './routes/auth.routes';
import roomRoutes from './routes/room.routes';
import executionRoutes from './routes/execution.routes';
import feedbackRoutes from './routes/feedback.routes';
import sessionRoutes from './routes/session.routes';

// Socket handlers
import { registerRoomHandlers } from './socket/room.handler';

// Error middleware (must be last)
import { errorMiddleware } from './middleware/error.middleware';

const app = express();
const httpServer = createServer(app);

// ── Socket.io server ────────────────────────────────────
const io = new Server(httpServer, {
    cors: {
        origin: env.CLIENT_URL,
        credentials: true,
    },
});

// Register socket handlers
io.on('connection', (socket) => {
    registerRoomHandlers(io, socket);
});

// ── Express middleware ──────────────────────────────────
app.use(helmet());
app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Health check ────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Routes ──────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/execute', executionRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/sessions', sessionRoutes);

// ── Global error handler (MUST be last) ────────────────
app.use(errorMiddleware);

// ── Start server ────────────────────────────────────────
async function bootstrap() {
    await connectDB();
    httpServer.listen(env.PORT, () => {
        console.log(`🚀 Server running on port ${env.PORT}`);
    });
}

bootstrap();

export default app;