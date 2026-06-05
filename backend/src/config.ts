import dotenv from 'dotenv';

dotenv.config();

export const config = {
    // Server
    port: parseInt(process.env.BACKEND_PORT || '3001'),
    host: process.env.BACKEND_HOST || 'localhost',
    nodeEnv: process.env.NODE_ENV || 'development',
    isDev: process.env.NODE_ENV === 'development',
    isProd: process.env.NODE_ENV === 'production',

    // JWT
    jwtSecret: process.env.JWT_SECRET || 'secret-key',
    jwtExpiry: process.env.JWT_EXPIRY || '24h',

    // APIs
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    groqApiKey: process.env.GROQ_API_KEY || '',
    tavilyApiKey: process.env.TAVILY_API_KEY || '',
    serperApiKey: process.env.SERPER_API_KEY || '',

    // Vector DB
    qdrantUrl: process.env.QDRANT_URL || 'http://localhost:6333',
    qdrantApiKey: process.env.QDRANT_API_KEY || '',

    // Storage
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',

    // Frontend
    frontendUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',

    // Observability
    langsmithApiKey: process.env.LANGSMITH_API_KEY || '',
    langsmithProject: process.env.LANGSMITH_PROJECT || 'ai-startup-os',

    // Email
    gmailClientId: process.env.GMAIL_CLIENT_ID || '',
    gmailClientSecret: process.env.GMAIL_CLIENT_SECRET || '',
    gmailRefreshToken: process.env.GMAIL_REFRESH_TOKEN || '',

    // GitHub
    githubToken: process.env.GITHUB_TOKEN || '',
    githubOwner: process.env.GITHUB_OWNER || '',

    // Slack
    slackBotToken: process.env.SLACK_BOT_TOKEN || '',
    slackSigningSecret: process.env.SLACK_SIGNING_SECRET || '',
};

export default config;
