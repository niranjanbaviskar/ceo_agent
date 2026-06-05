import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import logger from '../logger';

export interface AuthRequest extends Request {
    user?: { id: string; email: string };
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            logger.warn('No token provided');
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, config.jwtSecret) as {
            id: string;
            email: string;
        };
        req.user = decoded;

        next();
    } catch (error) {
        logger.error(error, 'Authentication failed');
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
    logger.error(err, 'Unhandled error');

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
    });
}
