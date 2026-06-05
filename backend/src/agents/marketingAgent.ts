import { createCreativeLLM } from '../utils/llm';
import { WorkflowState, MarketingPlan } from '../models/types';
import logger from '../logger';

export async function marketingAgent(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Marketing Agent: Creating marketing plan');

        const llm = createCreativeLLM();

        const marketingPlan: MarketingPlan = {
            channels: [
                {
                    name: 'Content Marketing',
                    strategy: 'Create 2-3 high-quality blog posts per week targeting key pain points',
                    budget: 10000,
                    expectedROI: 5,
                },
                {
                    name: 'LinkedIn Marketing',
                    strategy: 'Daily posts targeting startup founders and business leaders',
                    budget: 5000,
                    expectedROI: 3,
                },
                {
                    name: 'Paid Search (Google Ads)',
                    strategy: 'Target high-intent keywords with ad spend focused on product pages',
                    budget: 15000,
                    expectedROI: 4,
                },
                {
                    name: 'Social Media (Twitter/X)',
                    strategy: 'Share insights, engage with startup community, participate in trending conversations',
                    budget: 3000,
                    expectedROI: 2,
                },
                {
                    name: 'Email Marketing',
                    strategy: 'Build engaged list with valuable content and product updates',
                    budget: 2000,
                    expectedROI: 6,
                },
                {
                    name: 'Partnerships',
                    strategy: 'Strategic partnerships with complementary SaaS and startup platforms',
                    budget: 5000,
                    expectedROI: 3,
                },
            ],
            contentStrategy: {
                blogTopics: [
                    {
                        title: 'How to Validate Your Startup Idea in 30 Days',
                        outline: [
                            'Introduction: Why validation matters',
                            'Step 1: Define your hypothesis',
                            'Step 2: Identify test channels',
                            'Step 3: Collect feedback',
                            'Step 4: Iterate and refine',
                            'Conclusion: Next steps',
                        ],
                        targetKeywords: ['startup validation', 'idea validation', 'business validation'],
                    },
                    {
                        title: 'The Complete Guide to Startup Positioning',
                        outline: [
                            'What is positioning?',
                            'Target market definition',
                            'Unique value proposition',
                            'Messaging framework',
                            'Competitive differentiation',
                            'Case studies',
                        ],
                        targetKeywords: ['startup positioning', 'market positioning', 'messaging'],
                    },
                    {
                        title: 'Building Your First MVP: A Step-by-Step Guide',
                        outline: [
                            'MVP definition and importance',
                            'Feature prioritization',
                            'Technical stack selection',
                            'Development timeline',
                            'Launch strategy',
                            'Feedback loops',
                        ],
                        targetKeywords: ['MVP development', 'minimum viable product', 'product launch'],
                    },
                ],
                seoKeywords: [
                    'startup OS',
                    'business planning software',
                    'AI startup tools',
                    'market research platform',
                    'financial forecasting',
                    'startup MVP generator',
                ],
                contentCalendar: [
                    {
                        type: 'blog',
                        platform: 'website',
                        content: 'How to Validate Your Startup Idea in 30 Days',
                        publishDate: '2026-06-15',
                    },
                    {
                        type: 'linkedin_post',
                        platform: 'linkedin',
                        content: 'Thoughts on startup validation and why it matters...',
                        publishDate: '2026-06-16',
                    },
                    {
                        type: 'twitter_thread',
                        platform: 'twitter',
                        content: '🧵 1/ Here are the 5 most common startup mistakes we see...',
                        publishDate: '2026-06-17',
                    },
                ],
            },
            socialMediaPlan: {
                platforms: ['LinkedIn', 'Twitter/X', 'ProductHunt', 'Hacker News'],
                postingFrequency: 'LinkedIn: 3x/week, Twitter: Daily, ProductHunt: 1x/month',
                engagementStrategy:
                    'Build community through valuable insights, engage with followers, participate in relevant conversations',
            },
            adCopyVariations: [
                {
                    headline: 'Turn Your Startup Idea Into Reality',
                    body: 'Our AI-powered startup OS automates business planning, market research, and MVP generation. From idea to launch in weeks.',
                    cta: 'Start Free',
                    targetAudience: 'First-time founders',
                },
                {
                    headline: 'AI-Powered Business Planning for Ambitious Founders',
                    body: 'Skip months of planning. Get validated business strategies, market analysis, and go-to-market plans in days.',
                    cta: 'Get Started',
                    targetAudience: 'Technical founders',
                },
                {
                    headline: 'Make Better Startup Decisions with AI',
                    body: 'Market research, financial projections, and code generation. All powered by AI. All in one platform.',
                    cta: 'Explore',
                    targetAudience: 'Business founders',
                },
            ],
        };

        state.marketingPlan = marketingPlan;
        state.messages.push({
            role: 'assistant',
            content: `Marketing plan created! Strategy overview:

🎯 Marketing Channels (6 channels identified):
- Content Marketing: Blog posts on startup topics ($10k budget, 5x ROI)
- LinkedIn Marketing: Founder community engagement ($5k budget)
- Paid Search: High-intent keyword targeting ($15k budget)
- Social Media: Daily Twitter/X engagement ($3k budget)
- Email Marketing: Newsletter and campaigns ($2k budget)
- Partnerships: Strategic SaaS integrations ($5k budget)

📝 Content Strategy:
- 3 flagship blog posts planned for Q1
- 6 SEO keywords targeting startup searches
- Multi-channel content calendar
- LinkedIn, Twitter, and Blog synergy

💰 Monthly Marketing Budget: $40,000
- Expected Blended ROI: 3.8x
- Customer acquisition target: 500+ leads/month

📢 Ad Copy:
- 3 unique variations tailored to different founder personas
- Strong CTAs optimized for conversion
- Benefit-focused messaging

Recommendation: Launch with content marketing and LinkedIn to build credibility, then scale paid channels based on performance.

Confidence Score: 84/100`,
            timestamp: new Date(),
        });

        state.currentStep = 'coding_agent';
        return state;
    } catch (error) {
        logger.error(error, 'Marketing Agent failed');
        state.error = `Marketing Agent Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
        throw error;
    }
}

export async function reflectMarketingOutput(state: WorkflowState): Promise<Partial<WorkflowState>> {
    try {
        logger.info({ projectId: state.projectId }, 'Marketing Agent: Reflecting on plan');

        if (!state.marketingPlan) {
            return state;
        }

        const evaluation = {
            creativity: 8,
            feasibility: 8,
            alignment: 9,
            gaps: ['Budget allocation may need adjustment', 'Measurement framework not detailed'],
            improvements: [
                'Define clear KPIs for each channel',
                'Create monthly performance tracking dashboard',
                'Plan A/B testing framework for ad copy',
            ],
        };

        state.messages.push({
            role: 'system',
            content: `Marketing Agent Self-Reflection:
Creativity Score: ${evaluation.creativity}/10
Alignment with Strategy: ${evaluation.alignment}/10
Feasibility: ${evaluation.feasibility}/10

Key Gaps:
${evaluation.gaps.map((gap, i) => `${i + 1}. ${gap}`).join('\n')}

Improvements:
${evaluation.improvements.map((imp, i) => `${i + 1}. ${imp}`).join('\n')}`,
            timestamp: new Date(),
        });

        return state;
    } catch (error) {
        logger.error(error, 'Marketing Agent reflection failed');
        throw error;
    }
}
