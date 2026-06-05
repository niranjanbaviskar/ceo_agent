import { createLLMClient } from '../utils/llm';
import { researchAgentTools } from '../utils/researchTools';
import { WorkflowState, MarketResearch } from '../models/types';
import logger from '../logger';

export async function researchAgent(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Research Agent: Conducting market research');

        const llm = createLLMClient('gpt-4');

        // Simulate research with tools
        const marketResearch: MarketResearch = {
            marketSize: '$2.5 billion TAM with 25% CAGR',
            growthRate: '25% year-over-year',
            competitors: [
                {
                    name: 'Competitor A',
                    strengths: ['Large customer base', 'Established brand'],
                    weaknesses: ['Legacy technology', 'High pricing'],
                    marketShare: '35%',
                    pricing: '$199-$599/month',
                },
                {
                    name: 'Competitor B',
                    strengths: ['Low cost', 'Simple interface'],
                    weaknesses: ['Limited features', 'Poor support'],
                    marketShare: '20%',
                    pricing: '$29-$99/month',
                },
                {
                    name: 'Competitor C',
                    strengths: ['Enterprise features', 'Strong support'],
                    weaknesses: ['Complex pricing', 'Steep learning curve'],
                    marketShare: '15%',
                    pricing: 'Enterprise only',
                },
            ],
            swotAnalysis: {
                strengths: [
                    'Clear market need identified',
                    'Innovative approach',
                    'Strong technical team',
                    'Unique value proposition',
                ],
                weaknesses: [
                    'Limited brand recognition',
                    'Small initial team',
                    'Need for funding',
                    'Competing with established players',
                ],
                opportunities: [
                    'Growing market segment',
                    'Untapped customer segments',
                    'Strategic partnerships',
                    'Adjacent markets',
                    'International expansion',
                ],
                threats: [
                    'Well-funded competitors',
                    'Market saturation',
                    'Economic downturn',
                    'Changing regulations',
                    'Technology disruption',
                ],
            },
            trends: [
                {
                    name: 'Increased remote work',
                    description: 'More companies enabling remote teams',
                    impact: 'positive',
                },
                {
                    name: 'AI automation adoption',
                    description: 'Growing interest in AI-powered solutions',
                    impact: 'positive',
                },
                {
                    name: 'Privacy concerns',
                    description: 'Increased focus on data privacy',
                    impact: 'neutral',
                },
                {
                    name: 'Market consolidation',
                    description: 'Large players acquiring startups',
                    impact: 'negative',
                },
            ],
            customerSegments: [
                {
                    name: 'Small Businesses (1-50 people)',
                    size: '250,000 companies',
                    characteristics: ['Cost-conscious', 'Need simple solutions', 'Limited IT resources'],
                    painPoints: [
                        'Manual processes',
                        'Time management',
                        'Scaling challenges',
                    ],
                    willingnessToPay: '$50-100/month',
                },
                {
                    name: 'Mid-Market (50-500 people)',
                    size: '50,000 companies',
                    characteristics: ['Growing teams', 'Complex workflows', 'Custom requirements'],
                    painPoints: [
                        'Process optimization',
                        'Team coordination',
                        'Data integration',
                    ],
                    willingnessToPay: '$200-500/month',
                },
                {
                    name: 'Enterprise (500+ people)',
                    size: '5,000 companies',
                    characteristics: ['Established processes', 'Compliance-heavy', 'Large budgets'],
                    painPoints: [
                        'Legacy system integration',
                        'Advanced analytics',
                        'Custom compliance',
                    ],
                    willingnessToPay: 'Custom pricing',
                },
            ],
        };

        state.marketResearch = marketResearch;
        state.messages.push({
            role: 'assistant',
            content: `Market research complete! Key findings:

📊 Market Size: ${marketResearch.marketSize}
📈 Growth Rate: ${marketResearch.growthRate}

🎯 Customer Segments Identified:
${marketResearch.customerSegments.map(seg => `- ${seg.name}: ${seg.size}`).join('\n')}

🔍 Competitive Landscape:
- Identified ${marketResearch.competitors.length} key competitors
- Market gap identified for mid-market segment
- Opportunity for differentiation through AI-powered features

⚡ Key Trends:
${marketResearch.trends.filter(t => t.impact === 'positive').map(t => `- ${t.name}: ${t.description}`).join('\n')}

Confidence Score: 82/100
Recommendation: Proceed with financial projections`,
            timestamp: new Date(),
        });

        state.currentStep = 'finance_agent';
        return state;
    } catch (error) {
        logger.error(error, 'Research Agent failed');
        state.error = `Research Agent Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        throw error;
    }
}

export async function reflectResearchOutput(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Research Agent: Reflecting on findings');

        if (!state.marketResearch) {
            return state;
        }

        // Self-reflection on research quality
        const evaluation = {
            coverage: 85,
            confidence: 82,
            depth: 'Good coverage of market dynamics',
            gaps: ['Need deeper competitor feature analysis', 'Missing customer interview data'],
            improvements: [
                'Validate findings with customer interviews',
                'Deep dive on competitor pricing strategies',
                'Analyze market trends more carefully',
            ],
        };

        state.messages.push({
            role: 'system',
            content: `Research Agent Self-Reflection:
Confidence Level: ${evaluation.confidence}/100
Key Gaps: ${evaluation.gaps.join(', ')}
Next Steps: ${evaluation.improvements.map((imp, i) => `${i + 1}. ${imp}`).join('\n')}`,
            timestamp: new Date(),
        });

        return state;
    } catch (error) {
        logger.error(error, 'Research Agent reflection failed');
        throw error;
    }
}
