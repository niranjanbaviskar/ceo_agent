import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import prisma from '../db';
import { config } from '../config';
import logger from '../logger';

const router = express.Router();

interface AuthRequest extends Request {
    user?: { id: string; email: string };
}

/**
 * Register endpoint
 */
router.post('/auth/register', async (req: Request, res: Response) => {
    try {
        const { email, password, name } = req.body;

        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                name,
                role: 'USER',
            },
        });

        // Create token
        const token = jwt.sign({ id: user.id, email: user.email }, config.jwtSecret, {
            expiresIn: config.jwtExpiry,
        });

        logger.info({ userId: user.id }, 'User registered');

        res.json({
            success: true,
            token,
            user: { id: user.id, email: user.email, name: user.name },
        });
    } catch (error) {
        logger.error(error, 'Registration failed');
        res.status(500).json({ error: 'Registration failed' });
    }
});

/**
 * Login endpoint
 */
router.post('/auth/login', async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Missing email or password' });
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, config.jwtSecret, {
            expiresIn: config.jwtExpiry,
        });

        logger.info({ userId: user.id }, 'User logged in');

        res.json({
            success: true,
            token,
            user: { id: user.id, email: user.email, name: user.name },
        });
    } catch (error) {
        logger.error(error, 'Login failed');
        res.status(500).json({ error: 'Login failed' });
    }
});

/**
 * Get current user
 */
router.get('/auth/me', (req: AuthRequest, res: Response) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const decoded = jwt.verify(token, config.jwtSecret) as {
            id: string;
            email: string;
        };
        req.user = decoded;

        res.json({
            success: true,
            user: decoded,
        });
    } catch (error) {
        logger.error(error, 'Token verification failed');
        res.status(401).json({ error: 'Invalid token' });
    }
});

export default router;
