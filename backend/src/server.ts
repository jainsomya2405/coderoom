import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

import app from './app';
import { connectDB } from './config/database';

const PORT = parseInt(process.env.PORT || '3000', 10);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:4200';

async function bootstrap(): Promise<void> {
    await connectDB();

    const httpServer = http.createServer(app);

    const io = new Server(httpServer, {
        cors: {
            origin: ['http://localhost:4200', FRONTEND_URL],
            methods: ['GET', 'POST'],
            credentials: true,
        },
        pingTimeout: 60000,
        pingInterval: 25000,
    });

    httpServer.listen(PORT, () => {
        console.log(`
╔══════════════════════════════╗
║  ⚡ CodeRoom API running      ║
║  Port: ${PORT}                  ║
║  Mode: ${process.env.NODE_ENV || 'development'}          ║
╚══════════════════════════════╝`);
    });
}

// Start the app
bootstrap().catch((err) => {
    console.error('Startup failed:', err);
    process.exit(1);
});