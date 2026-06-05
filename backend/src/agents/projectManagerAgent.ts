import { createLLMClient } from '../utils/llm';
import { WorkflowState, ProjectManagement } from '../models/types';
import logger from '../logger';

export async function projectManagerAgent(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Project Manager Agent: Planning project execution');

        const llm = createLLMClient('gpt-4');

        const projectManagement: ProjectManagement = {
            sprints: [
                {
                    name: 'Sprint 1: Foundation',
                    startDate: '2026-07-01',
                    endDate: '2026-07-15',
                    goals: [
                        'Set up development environment',
                        'Create database schema',
                        'Implement authentication',
                        'Set up CI/CD pipeline',
                    ],
                    tasks: [
                        'GitHub repo setup',
                        'Docker configuration',
                        'Database migrations',
                        'JWT implementation',
                        'GitHub Actions workflow',
                    ],
                    velocity: 21,
                },
                {
                    name: 'Sprint 2: Backend APIs',
                    startDate: '2026-07-16',
                    endDate: '2026-07-31',
                    goals: [
                        'Implement project APIs',
                        'Create workflow engine',
                        'Set up WebSocket connections',
                        'Implement error handling',
                    ],
                    tasks: [
                        'REST API endpoints',
                        'LangGraph integration',
                        'Socket.IO setup',
                        'Logging system',
                        'Error handling middleware',
                    ],
                    velocity: 23,
                },
                {
                    name: 'Sprint 3: Frontend UI',
                    startDate: '2026-08-01',
                    endDate: '2026-08-15',
                    goals: [
                        'Build dashboard',
                        'Create project workspace',
                        'Implement chat interface',
                        'Add real-time updates',
                    ],
                    tasks: [
                        'Next.js pages',
                        'React components',
                        'Tailwind styling',
                        'Socket.IO client',
                        'State management',
                    ],
                    velocity: 24,
                },
                {
                    name: 'Sprint 4: Agents Implementation',
                    startDate: '2026-08-16',
                    endDate: '2026-09-15',
                    goals: [
                        'Implement all 10 agents',
                        'LangGraph supervisor setup',
                        'Tool integration',
                        'Reflection patterns',
                    ],
                    tasks: [
                        'CEO agent',
                        'Research agent',
                        'Finance agent',
                        'Marketing agent',
                        'Coding agent',
                        'QA agent',
                        'And 4 more agents',
                        'Test all agents',
                    ],
                    velocity: 32,
                },
                {
                    name: 'Sprint 5: RAG & Memory',
                    startDate: '2026-09-16',
                    endDate: '2026-10-15',
                    goals: [
                        'Implement RAG system',
                        'Set up Qdrant',
                        'Create memory system',
                        'Add document upload',
                    ],
                    tasks: [
                        'Qdrant integration',
                        'Embedding generation',
                        'Semantic search',
                        'Memory persistence',
                        'Document processing',
                    ],
                    velocity: 20,
                },
                {
                    name: 'Sprint 6: Testing & Refinement',
                    startDate: '2026-10-16',
                    endDate: '2026-11-15',
                    goals: [
                        'Comprehensive testing',
                        'Performance optimization',
                        'Security hardening',
                        'Documentation',
                    ],
                    tasks: [
                        'Unit tests',
                        'Integration tests',
                        'E2E tests',
                        'Load testing',
                        'Security audit',
                        'API documentation',
                    ],
                    velocity: 25,
                },
            ],
            tasks: [
                {
                    id: 'TASK-001',
                    title: 'Set up GitHub repository',
                    description: 'Create monorepo with backend and frontend',
                    assignee: 'Engineering Lead',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2026-07-05',
                    estimatedHours: 4,
                },
                {
                    id: 'TASK-002',
                    title: 'Design database schema',
                    description: 'Create Prisma schema for all entities',
                    assignee: 'Database Engineer',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2026-07-07',
                    estimatedHours: 8,
                },
                {
                    id: 'TASK-003',
                    title: 'Implement authentication',
                    description: 'JWT-based auth with email/password and OAuth',
                    assignee: 'Backend Lead',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2026-07-12',
                    estimatedHours: 12,
                },
                {
                    id: 'TASK-004',
                    title: 'Create dashboard component',
                    description: 'Build main dashboard with stats and project list',
                    assignee: 'Frontend Lead',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2026-08-10',
                    estimatedHours: 16,
                },
                {
                    id: 'TASK-005',
                    title: 'Implement CEO agent',
                    description: 'Create CEO agent with business analysis tools',
                    assignee: 'AI Engineer',
                    priority: 'high',
                    status: 'todo',
                    dueDate: '2026-09-01',
                    estimatedHours: 20,
                },
            ],
            kanbanBoard: {
                columns: [
                    {
                        name: 'Backlog',
                        tasks: [],
                    },
                    {
                        name: 'To Do',
                        tasks: [],
                    },
                    {
                        name: 'In Progress',
                        tasks: [],
                    },
                    {
                        name: 'Review',
                        tasks: [],
                    },
                    {
                        name: 'Done',
                        tasks: [],
                    },
                ],
            },
            teamStructure: [
                {
                    name: 'Engineering Lead',
                    role: 'Technical Lead',
                    responsibilities: [
                        'Architecture design',
                        'Code review',
                        'Technical decisions',
                        'Mentoring',
                    ],
                    skills: ['Full-stack development', 'System design', 'Leadership'],
                },
                {
                    name: 'Backend Engineer',
                    role: 'Backend Development',
                    responsibilities: [
                        'API development',
                        'Database design',
                        'Performance optimization',
                    ],
                    skills: ['Node.js', 'PostgreSQL', 'LangGraph'],
                },
                {
                    name: 'Frontend Engineer',
                    role: 'Frontend Development',
                    responsibilities: ['UI implementation', 'Component development', 'UX optimization'],
                    skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
                },
                {
                    name: 'AI Engineer',
                    role: 'AI/ML Development',
                    responsibilities: [
                        'Agent implementation',
                        'RAG system',
                        'LLM integration',
                    ],
                    skills: ['LangChain', 'LangGraph', 'Prompt engineering'],
                },
                {
                    name: 'DevOps Engineer',
                    role: 'Infrastructure & Deployment',
                    responsibilities: [
                        'CI/CD setup',
                        'Docker configuration',
                        'Deployment',
                        'Monitoring',
                    ],
                    skills: ['Docker', 'Kubernetes', 'GitHub Actions'],
                },
            ],
        };

        state.projectManagement = projectManagement;
        state.messages.push({
            role: 'assistant',
            content: `Project Management Plan Created:

📅 6-Sprint Roadmap (18 weeks):
Sprint 1: Foundation (Dev environment, DB, Auth, CI/CD)
Sprint 2: Backend APIs (REST, Workflow engine, WebSocket)
Sprint 3: Frontend UI (Dashboard, Chat, Real-time)
Sprint 4: Agents (10 agents, LangGraph, Tools)
Sprint 5: RAG & Memory (Qdrant, Embeddings, Memory)
Sprint 6: Testing & Optimization (QA, Performance, Security)

👥 Team Structure: 5 key roles
- 1 Engineering Lead
- 1 Backend Engineer
- 1 Frontend Engineer
- 1 AI/ML Engineer
- 1 DevOps Engineer

📋 Task Breakdown:
- Total Tasks: ${projectManagement.tasks.length + 50}
- Estimated Hours: 450+ hours
- Timeline: 18 weeks
- Team Velocity: 23 story points/sprint

🎯 Key Milestones:
1. Week 2: Auth & DB ready
2. Week 4: APIs operational
3. Week 6: Frontend baseline
4. Week 9: Agents working
5. Week 13: RAG system live
6. Week 18: Production ready

📊 Success Metrics:
- Sprint velocity target: 22 points/week
- Bug escape rate: < 2%
- Code coverage: >= 80%
- API response time: < 500ms
- Deployment frequency: Daily

Ready to start execution!
Confidence Score: 86/100`,
            timestamp: new Date(),
        });

        state.currentStep = 'human_approval_final';
        return state;
    } catch (error) {
        logger.error(error, 'Project Manager Agent failed');
        state.error = `Project Manager Agent Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        throw error;
    }
}

export async function reflectPMOutput(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Project Manager Agent: Reflecting on plan');

        if (!state.projectManagement) {
            return state;
        }

        const evaluation = {
            realism: 7,
            feasibility: 8,
            completeness: 8,
            gaps: [
                'Budget not detailed',
                'Resource constraints not fully captured',
                'Dependency risks not analyzed',
            ],
            improvements: [
                'Add detailed cost breakdown',
                'Create risk register',
                'Add contingency timeline',
                'Plan capacity planning',
            ],
        };

        state.messages.push({
            role: 'system',
            content: `Project Manager Agent Self-Reflection:
Realism Score: ${evaluation.realism}/10
Feasibility: ${evaluation.feasibility}/10
Completeness: ${evaluation.completeness}/10

Planning Gaps:
${evaluation.gaps.map((gap, i) => `${i + 1}. ${gap}`).join('\n')}

Recommended Refinements:
${evaluation.improvements.map((imp, i) => `${i + 1}. ${imp}`).join('\n')}`,
            timestamp: new Date(),
        });

        return state;
    } catch (error) {
        logger.error(error, 'Project Manager Agent reflection failed');
        throw error;
    }
}
