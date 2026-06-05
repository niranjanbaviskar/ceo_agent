import express, { Router, Request, Response } from 'express';
import prisma from '../db';
import { authMiddleware } from '../middleware/auth';
import { runWorkflow } from '../graph/supervisor';
import { getRagSystem } from '../rag/ragSystem';
import { getMemorySystem } from '../services/memoryService';
import { StartupIdea } from '../models/types';
import logger from '../logger';

const router = Router();

/**
 * Create a new project and start workflow
 */
router.post('/projects', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { title, description, idea } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Create project
        const project = await prisma.project.create({
            data: {
                userId,
                title,
                description,
                idea,
                status: 'ACTIVE',
            },
        });

        logger.info({ projectId: project.id }, 'Project created');

        res.json({
            success: true,
            project,
            message: 'Project created successfully',
        });
    } catch (error) {
        logger.error(error, 'Failed to create project');
        res.status(500).json({ error: 'Failed to create project' });
    }
});

/**
 * Get all projects for user
 */
router.get('/projects', authMiddleware, async (req: Request, res: Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const projects = await prisma.project.findMany({
            where: { userId },
            include: {
                workflows: { take: 5 },
                tasks: { take: 5 },
                _count: {
                    select: { workflows: true, tasks: true, documents: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ projects });
    } catch (error) {
        logger.error(error, 'Failed to fetch projects');
        res.status(500).json({ error: 'Failed to fetch projects' });
    }
});

/**
 * Get project details
 */
router.get('/projects/:projectId', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const project = await prisma.project.findFirst({
            where: { id: projectId, userId },
            include: {
                workflows: { orderBy: { createdAt: 'desc' }, take: 10 },
                tasks: { orderBy: { createdAt: 'desc' } },
                reports: { take: 10 },
                documents: { take: 10 },
            },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ project });
    } catch (error) {
        logger.error(error, 'Failed to fetch project');
        res.status(500).json({ error: 'Failed to fetch project' });
    }
});

/**
 * Execute startup analysis workflow
 */
router.post('/projects/:projectId/execute', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Fetch project
        const project = await prisma.project.findFirst({
            where: { id: projectId, userId },
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        // Create workflow
        const workflow = await prisma.workflow.create({
            data: {
                projectId,
                name: 'Startup Analysis',
                type: 'startup_analysis',
                status: 'IN_PROGRESS',
                input: JSON.parse(project.idea),
            },
        });

        logger.info({ projectId, workflowId: workflow.id }, 'Workflow created, starting execution');

        // Run workflow asynchronously
        const idea: StartupIdea = JSON.parse(project.idea);
        runWorkflow(idea, projectId, userId)
            .then(async result => {
                // Save results to database
                await prisma.workflow.update({
                    where: { id: workflow.id },
                    data: {
                        status: 'COMPLETED',
                        output: result,
                        completedAt: new Date(),
                    },
                });

                // Save reports
                if (result.businessStrategy) {
                    await prisma.report.create({
                        data: {
                            projectId,
                            type: 'business_strategy',
                            title: 'Business Strategy Report',
                            content: result.businessStrategy,
                        },
                    });
                }

                if (result.marketResearch) {
                    await prisma.report.create({
                        data: {
                            projectId,
                            type: 'market_research',
                            title: 'Market Research Report',
                            content: result.marketResearch,
                        },
                    });
                }

                logger.info({ projectId, workflowId: workflow.id }, 'Workflow completed successfully');
            })
            .catch(async error => {
                await prisma.workflow.update({
                    where: { id: workflow.id },
                    data: {
                        status: 'FAILED',
                        error: error.message,
                        completedAt: new Date(),
                    },
                });

                logger.error({ projectId, error }, 'Workflow execution failed');
            });

        res.json({
            success: true,
            workflow,
            message: 'Workflow started, processing your startup idea',
        });
    } catch (error) {
        logger.error(error, 'Failed to execute workflow');
        res.status(500).json({ error: 'Failed to execute workflow' });
    }
});

/**
 * Upload document for RAG
 */
router.post('/projects/:projectId/documents', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const { title, content, type, source } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Create document
        const document = await prisma.document.create({
            data: {
                projectId,
                title,
                content,
                type,
                source,
            },
        });

        // Add to RAG system
        const ragSystem = getRagSystem();
        await ragSystem.addDocuments([
            {
                id: document.id,
                content,
                metadata: {
                    source: source || 'user-upload',
                    type,
                    projectId,
                    userId,
                },
            },
        ]);

        logger.info({ projectId, documentId: document.id }, 'Document uploaded and indexed');

        res.json({
            success: true,
            document,
            message: 'Document uploaded and indexed successfully',
        });
    } catch (error) {
        logger.error(error, 'Failed to upload document');
        res.status(500).json({ error: 'Failed to upload document' });
    }
});

/**
 * RAG search
 */
router.post('/projects/:projectId/search', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const { query, type = 'semantic' } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const ragSystem = getRagSystem();

        let results;
        switch (type) {
            case 'semantic':
                results = await ragSystem.semanticSearch(query, 5);
                break;
            case 'hybrid':
                results = await ragSystem.hybridSearch(query, 5);
                break;
            case 'multi-query':
                results = await ragSystem.multiQuerySearch(query, 5);
                break;
            default:
                results = await ragSystem.semanticSearch(query, 5);
        }

        res.json({
            success: true,
            results,
            context: ragSystem.buildContext(results),
        });
    } catch (error) {
        logger.error(error, 'Search failed');
        res.status(500).json({ error: 'Search failed' });
    }
});

/**
 * Get project memories
 */
router.get('/projects/:projectId/memories', authMiddleware, async (req: Request, res: Response) => {
    try {
        const { projectId } = req.params;
        const userId = req.user?.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const memorySystem = getMemorySystem();
        const memories = await memorySystem.retrieveMemories(userId, projectId);

        res.json({
            success: true,
            memories,
        });
    } catch (error) {
        logger.error(error, 'Failed to fetch memories');
        res.status(500).json({ error: 'Failed to fetch memories' });
    }
});

export default router;
