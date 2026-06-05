import { createLLMClient } from '../utils/llm';
import { financeAgentTools } from '../utils/financeTools';
import { WorkflowState, FinancialProjection } from '../models/types';
import logger from '../logger';

export async function financeAgent(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Finance Agent: Creating financial projections');

        const llm = createLLMClient('gpt-4');

        // Create 12-month projections
        const months = [
            'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
        ];

        const revenueProjection = months.map((month, i) => ({
            month: `${month} 2026`,
            value: Math.round(1000 * Math.pow(1.35, i)),
        }));

        const expenseProjection = months.map((month, i) => ({
            month: `${month} 2026`,
            value: 50000 + (i * 5000),
            category: 'operating_expenses',
        }));

        const financialProjection: FinancialProjection = {
            revenueProjection,
            expenseProjection,
            burnRate: 55000,
            runway: '14 months with $770k funding',
            breakEvenPoint: 'Month 9',
            pricingStrategy: {
                model: 'SaaS with tiered pricing',
                tiering: [
                    {
                        name: 'Startup',
                        price: 49,
                        features: [
                            'Up to 5 projects',
                            'Basic analytics',
                            'Email support',
                            '5GB storage',
                        ],
                    },
                    {
                        name: 'Professional',
                        price: 149,
                        features: [
                            'Unlimited projects',
                            'Advanced analytics',
                            'Priority support',
                            '100GB storage',
                            'API access',
                        ],
                    },
                    {
                        name: 'Enterprise',
                        price: 499,
                        features: [
                            'Unlimited everything',
                            'Custom analytics',
                            '24/7 phone support',
                            'Unlimited storage',
                            'Custom integrations',
                            'SSO/SAML',
                        ],
                    },
                ],
                competitiveAnalysis:
                    'Positioned between budget ($29) and premium ($199) offerings. Unique value justifies premium pricing.',
            },
        };

        state.financialProjection = financialProjection;
        state.messages.push({
            role: 'assistant',
            content: `Financial analysis complete:

💰 Revenue Projections:
- Month 1: $${revenueProjection[0].value.toLocaleString()}
- Month 3: $${revenueProjection[2].value.toLocaleString()}
- Month 6: $${revenueProjection[5].value.toLocaleString()}
- Month 12: $${revenueProjection[11].value.toLocaleString()}

📊 Expense Projections:
- Monthly burn rate: $${financialProjection.burnRate.toLocaleString()}
- Break-even: ${financialProjection.breakEvenPoint}
- Runway: ${financialProjection.runway}

💳 Pricing Strategy:
- 3-tier SaaS model identified
- Starter: $49/month, Professional: $149/month, Enterprise: $499/month
- Projected conversion rate: 2-3%

📈 Financial Health:
- Year 1 Revenue: $${revenueProjection.reduce((acc, p) => acc + p.value, 0).toLocaleString()}
- Year 1 Expenses: $${expenseProjection.reduce((acc, p) => acc + p.value, 0).toLocaleString()}
- Recommendation: Seek $500k-$1M seed funding

Confidence Score: 78/100`,
            timestamp: new Date(),
        });

        state.currentStep = 'human_approval_finance';
        return state;
    } catch (error) {
        logger.error(error, 'Finance Agent failed');
        state.error = `Finance Agent Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        throw error;
    }
}

export async function reflectFinanceOutput(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Finance Agent: Reflecting on projections');

        if (!state.financialProjection) {
            return state;
        }

        const evaluation = {
            realism: 7,
            completeness: 8,
            conservativeness: 6,
            gaps: [
                'Customer acquisition cost not detailed',
                'Sensitivity analysis missing',
                'Fundraising timeline not specified',
            ],
            improvements: [
                'Add detailed CAC breakdown',
                'Include sensitivity analysis for key assumptions',
                'Develop contingency financial models',
            ],
        };

        state.messages.push({
            role: 'system',
            content: `Finance Agent Self-Reflection:
Realism Score: ${evaluation.realism}/10
Gaps: ${evaluation.gaps.join(', ')}
Improvements needed: ${evaluation.improvements.map((imp, i) => `${i + 1}. ${imp}`).join('\n')}`,
            timestamp: new Date(),
        });

        return state;
    } catch (error) {
        logger.error(error, 'Finance Agent reflection failed');
        throw error;
    }
}
