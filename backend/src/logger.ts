import pino from 'pino';
import { config } from './config';

const logger = pino({
    level: config.isDev ? 'debug' : 'info',
    transport: config.isDev
        ? {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
            },
        }
        : undefined,
    timestamp: pino.stdTimeFunctions.isoTime,
});

export default logger;
