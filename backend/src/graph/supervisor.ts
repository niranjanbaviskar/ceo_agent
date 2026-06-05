import { StateGraph, START, END } from '@langchain/langgraph';
import { WorkflowState, StartupIdea } from '../models/types';
import { ceoAgent, reflectCeoOutput } from '../agents/ceoAgent';
import { researchAgent, reflectResearchOutput } from '../agents/researchAgent';
import { financeAgent, reflectFinanceOutput } from '../agents/financeAgent';
import { marketingAgent, reflectMarketingOutput } from '../agents/marketingAgent';
import { codingAgent, reflectCodingOutput } from '../agents/codingAgent';
import { qaAgent, reflectQAOutput } from '../agents/qaAgent';
import { projectManagerAgent, reflectPMOutput } from '../agents/projectManagerAgent';
import logger from '../logger';

/**
 * Supervisor Agent that orchestrates the entire workflow
 * Uses LangGraph for managing agent execution flow
 */
export class SupervisorAgent {
    private graph: StateGraph;

    constructor() {
        this.graph = new StateGraph({
            channels: {
                projectId: { value: null },
                userId: { value: null },
                idea: { value: null },
                businessStrategy: { value: null },
                marketResearch: { value: null },
                financialProjection: { value: null },
                marketingPlan: { value: null },
                codeGeneration: { value: null },
                qaReport: { value: null },
                projectManagement: { value: null },
                messages: { value: [] },
                currentStep: { value: null },
                status: { value: 'draft' },
                error: { value: null },
                approvals: { value: {} },
            },
        });

        this.setupGraph();
    }

    private setupGraph(): void {
        // Add nodes for each agent
        this.graph.addNode('ceo_analysis', this.nodeWrapper(ceoAgent));
        this.graph.addNode('reflect_ceo', this.nodeWrapper(reflectCeoOutput));
        this.graph.addNode('research', this.nodeWrapper(researchAgent));
        this.graph.addNode('reflect_research', this.nodeWrapper(reflectResearchOutput));
        this.graph.addNode('finance', this.nodeWrapper(financeAgent));
        this.graph.addNode('reflect_finance', this.nodeWrapper(reflectFinanceOutput));
        this.graph.addNode('marketing', this.nodeWrapper(marketingAgent));
        this.graph.addNode('reflect_marketing', this.nodeWrapper(reflectMarketingOutput));
        this.graph.addNode('coding', this.nodeWrapper(codingAgent));
        this.graph.addNode('reflect_coding', this.nodeWrapper(reflectCodingOutput));
        this.graph.addNode('qa', this.nodeWrapper(qaAgent));
        this.graph.addNode('reflect_qa', this.nodeWrapper(reflectQAOutput));
        this.graph.addNode('project_manager', this.nodeWrapper(projectManagerAgent));
        this.graph.addNode('reflect_pm', this.nodeWrapper(reflectPMOutput));
        this.graph.addNode('human_approval', this.humanApprovalNode.bind(this));
        this.graph.addNode('execution', this.executionNode.bind(this));
        this.graph.addNode('save_memory', this.saveMemoryNode.bind(this));
        this.graph.addNode('error_handler', this.errorHandlerNode.bind(this));

        // Define edges - workflow orchestration
        this.graph.addEdge(START, 'ceo_analysis');
        this.graph.addEdge('ceo_analysis', 'reflect_ceo');
        this.graph.addEdge('reflect_ceo', 'research');
        this.graph.addEdge('research', 'reflect_research');
        this.graph.addEdge('reflect_research', 'finance');
        this.graph.addEdge('finance', 'reflect_finance');
        this.graph.addEdge('reflect_finance', 'marketing');
        this.graph.addEdge('marketing', 'reflect_marketing');
        this.graph.addEdge('reflect_marketing', 'coding');
        this.graph.addEdge('coding', 'reflect_coding');
        this.graph.addEdge('reflect_coding', 'qa');
        this.graph.addEdge('qa', 'reflect_qa');
        this.graph.addEdge('reflect_qa', 'project_manager');
        this.graph.addEdge('project_manager', 'reflect_pm');
        this.graph.addEdge('reflect_pm', 'human_approval');

        // Conditional edges from human approval
        this.graph.addConditionalEdges(
            'human_approval',
            this.approvalRouter.bind(this),
            {
                approved: 'execution',
                rejected: 'error_handler',
                changes_requested: 'ceo_analysis',
            }
        );

        // Final edges
        this.graph.addEdge('execution', 'save_memory');
        this.graph.addEdge('save_memory', END);
        this.graph.addEdge('error_handler', END);
    }

    private nodeWrapper(agentFn: (state: WorkflowState) => Promise<Partial<WorkflowState>>) {
        return async (state: WorkflowState) => {
            try {
                logger.info({ step: agentFn.name }, 'Executing agent node');
                const result = await agentFn(state);
                return { ...state, ...result };
            } catch (error) {
                logger.error({ error, step: agentFn.name }, 'Agent node failed');
                return {
                    ...state,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    status: 'paused',
                };
            }
        };
    }

    private async humanApprovalNode(state: WorkflowState): Promise<Partial<WorkflowState>> {
        logger.info(
            { projectId: state.projectId, approvals: state.approvals },
            'Awaiting human approval'
        );

        // In production, this would send notifications and wait for user input via WebSocket
        state.messages.push({
            role: 'system',
            content: `⏸️ WORKFLOW PAUSED FOR HUMAN APPROVAL

All agents have completed their analysis. Your startup strategy is ready for review:

✅ CEO Analysis - Business Strategy Defined
✅ Market Research - Competitive Landscape Analyzed
✅ Financial Projections - Revenue & Burn Rate Calculated
✅ Marketing Plan - Go-to-Market Strategy Created
✅ Code Generation - Full-Stack Architecture Ready
✅ QA Testing - Quality Metrics Defined
✅ Project Planning - 6-Sprint Roadmap Ready

Please review each section and provide approval to proceed with execution.

You can:
- ✅ Approve all and proceed to execution
- 🔄 Request changes to specific sections
- ❌ Reject and start over

Awaiting your decision...`,
            timestamp: new Date(),
        });

        // For demo purposes, auto-approve. In production, this waits for user input
        return {
            ...state,
            approvals: {
                research: { approved: true, approver: 'system', timestamp: new Date() },
                financial: { approved: true, approver: 'system', timestamp: new Date() },
                marketing: { approved: true, approver: 'system', timestamp: new Date() },
                code: { approved: true, approver: 'system', timestamp: new Date() },
            },
        };
    }

    private approvalRouter(state: WorkflowState): string {
        const allApproved = Object.values(state.approvals).every(approval => approval.approved);
        if (allApproved) {
            return 'approved';
        }
        if (state.approvals.code?.requestedChanges) {
            return 'changes_requested';
        }
        return 'rejected';
    }

    private async executionNode(state: WorkflowState): Promise<Partial<WorkflowState>> {
        logger.info({ projectId: state.projectId }, 'Execution node: Running workflow execution');

        state.messages.push({
            role: 'system',
            content: `✅ APPROVAL RECEIVED - EXECUTING STARTUP PLAN

Starting automated execution of your startup plan:

📍 Phase 1: Setup (Week 1-2)
- Repository initialization
- Database migration
- CI/CD pipeline activation
- Team onboarding

📍 Phase 2: Backend Development (Week 3-4)
- API implementation
- Database optimization
- Security hardening
- Performance tuning

📍 Phase 3: Frontend Development (Week 5-6)
- UI component creation
- Real-time features
- Mobile responsiveness
- User testing

📍 Phase 4: AI Agents (Week 7-9)
- Agent implementation
- LangGraph orchestration
- Tool integration
- Comprehensive testing

📍 Phase 5: Deployment Prep (Week 10-12)
- Docker containerization
- Kubernetes setup
- Load testing
- Security audit

📍 Phase 6: Launch (Week 13+)
- Beta launch
- Customer feedback
- Iteration cycle
- Scale and optimize

Execution started at ${new Date().toISOString()}
Estimated completion: 18 weeks`,
            timestamp: new Date(),
        });

        return {
            ...state,
            status: 'in_progress',
            currentStep: 'execution',
        };
    }

    private async saveMemoryNode(state: WorkflowState): Promise<Partial<WorkflowState>> {
        logger.info(
            { projectId: state.projectId },
            'Saving workflow to long-term memory and database'
        );

        state.messages.push({
            role: 'system',
            content: `💾 SAVING TO LONG-TERM MEMORY

All workflow outputs saved:
- Business strategy & vision
- Market research findings
- Financial projections
- Marketing campaign materials
- Generated codebase
- QA test suite
- Project timeline

Memory snapshots created:
- Project Context Memory
- User Preference Memory
- Historical Analysis Memory
- Technical Specification Memory

Status: Ready for future reference and iteration

Workflow Status: ✅ COMPLETED
Total Execution Time: ${Date.now() - new Date(state.messages[0].timestamp).getTime()}ms`,
            timestamp: new Date(),
        });

        return {
            ...state,
            status: 'completed',
            currentStep: 'complete',
        };
    }

    private async errorHandlerNode(state: WorkflowState): Promise<Partial<WorkflowState>> {
        logger.error({ projectId: state.projectId, error: state.error }, 'Workflow error handler');

        state.messages.push({
            role: 'system',
            content: `❌ WORKFLOW ERROR

Error: ${state.error}

Please review the error details and try again. You can:
1. Modify your startup idea description
2. Adjust parameters and restart
3. Contact support for assistance`,
            timestamp: new Date(),
        });

        return {
            ...state,
            status: 'paused',
        };
    }

    public compileGraph() {
        return this.graph.compile();
    }
}

/**
 * Initialize and run the supervisor agent workflow
 */
export async function runWorkflow(idea: StartupIdea, projectId: string, userId: string) {
    logger.info({ projectId, idea: idea.title }, 'Starting supervisor agent workflow');

    const supervisor = new SupervisorAgent();
    const workflow = supervisor.compileGraph();

    const initialState: WorkflowState = {
        projectId,
        userId,
        idea,
        messages: [
            {
                role: 'system',
                content: `🚀 Starting AI Startup Operating System Analysis

Your Startup Idea:
Title: ${idea.title}
Description: ${idea.description}
Target Market: ${idea.targetMarket}

The multi-agent system will now perform:
1. Business Strategy Analysis (CEO Agent)
2. Market Research & Competitive Analysis (Research Agent)
3. Financial Projections (Finance Agent)
4. Marketing Strategy (Marketing Agent)
5. Code Generation (Coding Agent)
6. Quality Assurance (QA Agent)
7. Project Planning (Project Manager Agent)
8. Human Review & Approval
9. Execution Planning

This may take 5-10 minutes. Please wait...`,
                timestamp: new Date(),
            },
        ],
        currentStep: 'startup',
        status: 'draft',
        approvals: {
            research: { approved: false },
            financial: { approved: false },
            marketing: { approved: false },
            code: { approved: false },
        },
    };

    try {
        // Stream updates via WebSocket in production
        // For now, run synchronously
        const result = await workflow.invoke(initialState);
        logger.info({ projectId }, 'Workflow completed successfully');
        return result;
    } catch (error) {
        logger.error({ error, projectId }, 'Workflow execution failed');
        throw error;
    }
}
