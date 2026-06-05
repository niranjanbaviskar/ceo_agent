export interface StartupIdea {
    title: string;
    description: string;
    targetMarket: string;
    problemStatement: string;
    proposedSolution: string;
    targetAudience: string;
}

export interface BusinessStrategy {
    visionStatement: string;
    missionStatement: string;
    coreValues: string[];
    targetMarket: string;
    uniqueValueProposition: string;
    roadmap: Milestone[];
    kpis: KPI[];
}

export interface Milestone {
    name: string;
    description: string;
    targetDate: string;
    tasks: string[];
    dependencies: string[];
}

export interface KPI {
    name: string;
    target: number;
    unit: string;
    timeline: string;
}

export interface MarketResearch {
    marketSize: string;
    growthRate: string;
    competitors: Competitor[];
    swotAnalysis: SWOT;
    trends: Trend[];
    customerSegments: CustomerSegment[];
}

export interface Competitor {
    name: string;
    strengths: string[];
    weaknesses: string[];
    marketShare: string;
    pricing: string;
}

export interface SWOT {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
}

export interface Trend {
    name: string;
    description: string;
    impact: 'positive' | 'negative' | 'neutral';
}

export interface CustomerSegment {
    name: string;
    size: string;
    characteristics: string[];
    painPoints: string[];
    willingnessToPay: string;
}

export interface FinancialProjection {
    revenueProjection: MonthlyProjection[];
    expenseProjection: MonthlyProjection[];
    burnRate: number;
    runway: string;
    breakEvenPoint: string;
    pricingStrategy: PricingStrategy;
}

export interface MonthlyProjection {
    month: string;
    value: number;
    category?: string;
}

export interface PricingStrategy {
    model: string;
    tiering: PricingTier[];
    competitiveAnalysis: string;
}

export interface PricingTier {
    name: string;
    price: number;
    features: string[];
}

export interface MarketingPlan {
    channels: MarketingChannel[];
    contentStrategy: ContentStrategy;
    socialMediaPlan: SocialMediaPlan;
    adCopyVariations: AdCopy[];
}

export interface MarketingChannel {
    name: string;
    strategy: string;
    budget: number;
    expectedROI: number;
}

export interface ContentStrategy {
    blogTopics: BlogTopic[];
    seoKeywords: string[];
    contentCalendar: ContentItem[];
}

export interface BlogTopic {
    title: string;
    outline: string[];
    targetKeywords: string[];
}

export interface ContentItem {
    type: string;
    platform: string;
    content: string;
    publishDate: string;
}

export interface SocialMediaPlan {
    platforms: string[];
    postingFrequency: string;
    engagementStrategy: string;
}

export interface AdCopy {
    headline: string;
    body: string;
    cta: string;
    targetAudience: string;
}

export interface CodeGenerationOutput {
    architecture: string;
    frontend: CodeModule[];
    backend: CodeModule[];
    database: DatabaseSchema;
    apis: ApiEndpoint[];
    deploymentConfig: DeploymentConfig;
}

export interface CodeModule {
    name: string;
    description: string;
    code: string;
    dependencies: string[];
    tests: string;
}

export interface DatabaseSchema {
    tables: TableDefinition[];
    relationships: Relationship[];
}

export interface TableDefinition {
    name: string;
    columns: Column[];
    indexes: Index[];
}

export interface Column {
    name: string;
    type: string;
    nullable: boolean;
    default?: string;
}

export interface Index {
    name: string;
    columns: string[];
    unique: boolean;
}

export interface Relationship {
    fromTable: string;
    toTable: string;
    type: 'one-to-one' | 'one-to-many' | 'many-to-many';
    foreignKey: string;
}

export interface ApiEndpoint {
    method: string;
    path: string;
    description: string;
    parameters: Parameter[];
    response: string;
}

export interface Parameter {
    name: string;
    type: string;
    required: boolean;
    description: string;
}

export interface DeploymentConfig {
    docker: DockerConfig;
    kubernetes: KubernetesConfig;
    cicd: CICDConfig;
}

export interface DockerConfig {
    dockerfile: string;
    dockerCompose: string;
}

export interface KubernetesConfig {
    deployment: string;
    service: string;
    configMap: string;
}

export interface CICDConfig {
    githubActions: string;
    environments: string[];
}

export interface QAReport {
    unitTestCoverage: number;
    integrationTestCoverage: number;
    bugs: Bug[];
    codeQuality: CodeQuality;
    performanceMetrics: PerformanceMetric[];
}

export interface Bug {
    id: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    title: string;
    description: string;
    reproductionSteps: string[];
    suggestedFix: string;
}

export interface CodeQuality {
    complexity: number;
    maintainability: number;
    testCoverage: number;
    securityScore: number;
}

export interface PerformanceMetric {
    name: string;
    value: number;
    unit: string;
    threshold: number;
    status: 'pass' | 'warn' | 'fail';
}

export interface ProjectManagement {
    sprints: Sprint[];
    tasks: ProjectTask[];
    kanbanBoard: KanbanBoard;
    teamStructure: TeamMember[];
}

export interface Sprint {
    name: string;
    startDate: string;
    endDate: string;
    goals: string[];
    tasks: string[];
    velocity: number;
}

export interface ProjectTask {
    id: string;
    title: string;
    description: string;
    assignee: string;
    priority: 'low' | 'medium' | 'high';
    status: 'todo' | 'in-progress' | 'review' | 'done';
    dueDate: string;
    estimatedHours: number;
}

export interface KanbanBoard {
    columns: KanbanColumn[];
}

export interface KanbanColumn {
    name: string;
    tasks: ProjectTask[];
}

export interface TeamMember {
    name: string;
    role: string;
    responsibilities: string[];
    skills: string[];
}

export interface WorkflowState {
    projectId: string;
    userId: string;
    idea: StartupIdea;
    businessStrategy?: BusinessStrategy;
    marketResearch?: MarketResearch;
    financialProjection?: FinancialProjection;
    marketingPlan?: MarketingPlan;
    codeGeneration?: CodeGenerationOutput;
    qaReport?: QAReport;
    projectManagement?: ProjectManagement;
    messages: Message[];
    currentStep: string;
    status: 'draft' | 'in_progress' | 'completed' | 'paused';
    error?: string;
    approvals: ApprovalState;
}

export interface Message {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    metadata?: Record<string, any>;
}

export interface ApprovalState {
    research: ApprovalStatus;
    financial: ApprovalStatus;
    marketing: ApprovalStatus;
    code: ApprovalStatus;
}

export interface ApprovalStatus {
    approved: boolean;
    approver?: string;
    feedback?: string;
    timestamp?: Date;
    requestedChanges?: string[];
}

export interface ToolInput {
    [key: string]: any;
}

export interface ToolOutput {
    success: boolean;
    data?: any;
    error?: string;
    metadata?: Record<string, any>;
}

export interface AgentConfig {
    name: string;
    model: string;
    temperature: number;
    maxTokens: number;
    tools: string[];
}
