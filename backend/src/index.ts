import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { config } from './config';
import logger from './logger';
import { errorHandler } from './middleware/auth';
import authRoutes from './api/authRoutes';
import projectRoutes from './api/projectRoutes';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: {
        origin: config.frontendUrl,
        credentials: true,
    },
});

// Middleware
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb' }));

// Logging middleware
app.use((req, express, next) => {
    logger.info(
        {
            method: req.method,
            path: req.path,
            ip: req.ip,
        },
        `${req.method} ${req.path}`
    );
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// API Routes
app.use('/api', authRoutes);
app.use('/api', projectRoutes);

// Socket.IO events
io.on('connection', socket => {
    logger.info({ socketId: socket.id }, 'Socket.IO client connected');

    socket.on('startup_idea', data => {
        logger.info({ projectId: data.projectId }, 'Received startup idea via WebSocket');
        // Broadcast to other clients
        io.emit('workflow_started', {
            projectId: data.projectId,
            status: 'analyzing',
        });
    });

    socket.on('disconnect', () => {
        logger.info({ socketId: socket.id }, 'Socket.IO client disconnected');
    });

    socket.on('error', error => {
        logger.error({ error, socketId: socket.id }, 'Socket.IO error');
    });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Start server
httpServer.listen(config.port, config.host, () => {
    logger.info(
        { port: config.port, host: config.host, env: config.nodeEnv },
        `Server started at http://${config.host}:${config.port}`
    );
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    httpServer.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT received, shutting down gracefully');
    httpServer.close(() => {
        logger.info('Server closed');
        process.exit(0);
    });
});

export { app, httpServer, io };
