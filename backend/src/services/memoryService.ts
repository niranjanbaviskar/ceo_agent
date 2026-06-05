import prisma from '../db';
import logger from '../logger';

export interface MemoryEntry {
    userId?: string;
    projectId?: string;
    type: 'SHORT_TERM' | 'LONG_TERM' | 'SEMANTIC' | 'EPISODIC';
    content: string;
    metadata?: Record<string, any>;
}

/**
 * Advanced Memory System with multiple memory types
 * - Short-term: Current session context
 * - Long-term: Persistent user/project history
 * - Semantic: Extracted concepts and relationships
 * - Episodic: Specific events and experiences
 */
export class MemorySystem {
    /**
     * Store memory
     */
    async storeMemory(entry: MemoryEntry): Promise<void> {
        try {
            await prisma.memory.create({
                data: {
                    userId: entry.userId,
                    projectId: entry.projectId,
                    type: entry.type,
                    content: entry.content,
                    metadata: entry.metadata || {},
                },
            });
            logger.debug({ type: entry.type }, 'Memory stored');
        } catch (error) {
            logger.error(error, 'Failed to store memory');
            throw error;
        }
    }

    /**
     * Retrieve memories by type and context
     */
    async retrieveMemories(
        userId?: string,
        projectId?: string,
        type?: 'SHORT_TERM' | 'LONG_TERM' | 'SEMANTIC' | 'EPISODIC'
    ): Promise<MemoryEntry[]> {
        try {
            const memories = await prisma.memory.findMany({
                where: {
                    userId,
                    projectId,
                    type,
                },
                orderBy: { createdAt: 'desc' },
            });

            return memories.map(m => ({
                userId: m.userId || undefined,
                projectId: m.projectId || undefined,
                type: m.type as any,
                content: m.content,
                metadata: m.metadata as Record<string, any>,
            }));
        } catch (error) {
            logger.error(error, 'Failed to retrieve memories');
            throw error;
        }
    }

    /**
     * Get recent context
     */
    async getRecentContext(projectId: string, maxItems: number = 10): Promise<string> {
        try {
            const shortTermMemories = await this.retrieveMemories(
                undefined,
                projectId,
                'SHORT_TERM'
            );

            return shortTermMemories
                .slice(0, maxItems)
                .map(m => m.content)
                .join('\n\n');
        } catch (error) {
            logger.error(error, 'Failed to get recent context');
            throw error;
        }
    }

    /**
     * Store long-term knowledge
     */
    async storeLongTermMemory(
        userId: string,
        projectId: string,
        key: string,
        value: any
    ): Promise<void> {
        try {
            await this.storeMemory({
                userId,
                projectId,
                type: 'LONG_TERM',
                content: `${key}: ${JSON.stringify(value)}`,
                metadata: { key, valueType: typeof value },
            });
        } catch (error) {
            logger.error(error, 'Failed to store long-term memory');
            throw error;
        }
    }

    /**
     * Extract and store semantic relationships
     */
    async storeSemanticMemory(
        projectId: string,
        entities: string[],
        relationships: Record<string, string[]>
    ): Promise<void> {
        try {
            const content = {
                entities,
                relationships,
                timestamp: new Date().toISOString(),
            };

            await this.storeMemory({
                projectId,
                type: 'SEMANTIC',
                content: JSON.stringify(content),
                metadata: { entities, relationshipCount: Object.keys(relationships).length },
            });
        } catch (error) {
            logger.error(error, 'Failed to store semantic memory');
            throw error;
        }
    }

    /**
     * Record events and experiences
     */
    async recordEpisode(
        projectId: string,
        eventType: string,
        eventData: any,
        outcome: string
    ): Promise<void> {
        try {
            const episode = {
                eventType,
                eventData,
                outcome,
                timestamp: new Date().toISOString(),
            };

            await this.storeMemory({
                projectId,
                type: 'EPISODIC',
                content: `[${eventType}] ${outcome}`,
                metadata: episode,
            });
        } catch (error) {
            logger.error(error, 'Failed to record episode');
            throw error;
        }
    }

    /**
     * Clear old memories
     */
    async clearOldMemories(projectId: string, daysOld: number = 30): Promise<void> {
        try {
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysOld);

            await prisma.memory.deleteMany({
                where: {
                    projectId,
                    createdAt: { lt: cutoffDate },
                    type: 'SHORT_TERM',
                },
            });

            logger.info({ projectId, daysOld }, 'Old memories cleared');
        } catch (error) {
            logger.error(error, 'Failed to clear old memories');
            throw error;
        }
    }
}

// Singleton instance
let memorySystemInstance: MemorySystem | null = null;

export function getMemorySystem(): MemorySystem {
    if (!memorySystemInstance) {
        memorySystemInstance = new MemorySystem();
    }
    return memorySystemInstance;
}
