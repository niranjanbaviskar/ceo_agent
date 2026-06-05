# Architecture Documentation

## System Overview

The AI Startup OS is a multi-agent AI system that orchestrates specialized agents to analyze startup ideas and generate comprehensive business plans. The architecture follows a supervisor pattern with reflective agents.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (Next.js)               │
│  Dashboard | Projects | Workspace | Settings        │
└──────────────────────┬──────────────────────────────┘
                       │
                       │ REST API + WebSocket
                       ↓
┌─────────────────────────────────────────────────────┐
│                  Backend (Express.js)               │
├─────────────────────────────────────────────────────┤
│  Auth Routes     │  Project Routes  │  RAG Routes   │
└────────┬─────────┴────────┬─────────┴────────┬──────┘
         │                  │                  │
         ↓                  ↓                  ↓
    ┌─────────┐         ┌──────────┐      ┌──────────┐
    │ PostgreSQL       │ Supervisor   │  │ Qdrant    │
    │ (Business Data)  │ Agent        │  │ (Embeddings)
    └─────────┘        │(LangGraph)   │  └──────────┘
                       └──────────┬──┘
                                  │
                    ┌─────────────┴──────────────┐
                    │                            │
         ┌──────────┴────────┐      ┌────────────┴──────────┐
         │                   │      │                       │
    ┌────▼─────┐  ┌────▼─────┐  ┌──▼───┐  ┌──────┐  ┌─────▼──┐
    │ CEO       │  │ Research │  │Finance  │Marketing│ Coding │
    │ Agent     │  │ Agent    │  │ Agent   │ Agent   │ Agent  │
    └──────────┘  └──────────┘  └────────┘ └──────┘  └───────┘
         ↓             ↓             ↓        ↓         ↓
    ┌─────────────────────────────────────────────────────┐
    │       Agent Tools & Utilities                       │
    │  - Market Research Tools  - Financial Models        │
    │  - Code Generation        - Testing Frameworks      │
    └─────────────────────────────────────────────────────┘
```

## Component Architecture

### Frontend Layer (Next.js)

**Responsibilities:**
- User interface and interactions
- Real-time updates via WebSocket
- Client-side state management
- Form handling and validation
- Analytics and tracking

**Key Components:**
- `page.tsx` - Landing page
- `auth/` - Authentication pages
- `dashboard/` - Main dashboard
- `projects/` - Project management
- `workspace/` - Real-time workspace

### API Layer (Express.js)

**Endpoints:**
- Authentication (/api/auth)
- Projects (/api/projects)
- Documents (/api/documents)
- Workflows (/api/workflows)
- RAG Search (/api/search)

**Features:**
- JWT token validation
- Request logging
- Error handling
- Rate limiting (ready)
- CORS support

### Business Logic Layer

#### Supervisor Agent (LangGraph)

The orchestrator that manages workflow execution:

```typescript
Supervisor Flow:
1. Initialize with user startup idea
2. Route to CEO Agent for strategy
3. Parallel execution of analysis agents
4. Reflection phase for each agent
5. Human approval checkpoint
6. Execution phase
7. Memory persistence
```

**Workflow Graph:**
```
START → CEO Analysis → Reflect
    ↓
Research → Reflect
    ↓
Finance → Reflect → Marketing → Reflect
    ↓
Coding → Reflect → QA → Reflect
    ↓
Project Manager → Reflect → Human Approval
    ↓
Execution → Save Memory → END
```

#### Individual Agents

Each agent implements the Plan-Execute-Reflect-Improve cycle:

1. **CEO Agent** - Strategy & Vision
2. **Research Agent** - Market Analysis
3. **Finance Agent** - Financial Modeling
4. **Marketing Agent** - Go-to-Market Strategy
5. **Coding Agent** - Architecture & Code
6. **QA Agent** - Testing & Quality
7. **Project Manager Agent** - Roadmap
8. **Memory Agent** - Knowledge Storage
9. **Email Agent** - Communications
10. **Meeting Agent** - Meeting Management

### Data Layer

#### Neon (Serverless PostgreSQL)

**Key Tables:**
- `users` - User accounts
- `projects` - Startup projects
- `workflows` - Execution workflows
- `workflow_steps` - Individual agent runs
- `tasks` - Project tasks
- `documents` - Uploaded files
- `reports` - Generated outputs
- `memories` - Long-term storage
- `audit_logs` - Compliance tracking

**Benefits of Neon:**
- Serverless architecture (pay-per-use)
- Automatic scaling
- Point-in-time restore (PITR)
- Automatic backups
- High availability with replication
- Zero downtime branching for testing

**Relationships:**
```
User
  ├─ Projects
  │   ├─ Workflows
  │   │   └─ WorkflowSteps
  │   ├─ Tasks
  │   ├─ Documents
  │   ├─ Reports
  │   └─ Memories
  └─ ApiKeys
```

#### Qdrant (Vector Database)

**Purpose:**
- Store document embeddings
- Semantic search across knowledge base
- Hybrid search (semantic + keyword)
- Multi-query retrieval
- Metadata filtering

**Collections:**
- `ai_startup_documents` - Main document collection

### RAG System

**Architecture:**
```
Document Upload
    ↓
Text Splitting
    ↓
OpenAI Embeddings
    ↓
Qdrant Storage
    ↓
Query Processing
    ├─ Semantic Search
    ├─ Keyword Search
    ├─ Hybrid Search
    └─ Multi-Query Search
    ↓
Result Re-ranking
    ↓
Context Building
```

**Search Types:**
1. **Semantic** - Vector similarity matching
2. **Hybrid** - Combined semantic + keyword
3. **Multi-Query** - Multiple query generation
4. **Filtered** - Metadata-based filtering

### Memory System

**Memory Types:**

1. **Short-term** (Session)
   - Current conversation context
   - Immediate decisions
   - Auto-cleaned after session

2. **Long-term** (Persistent)
   - User preferences
   - Project history
   - Learned patterns
   - Permanent storage

3. **Semantic** (Conceptual)
   - Extracted entities
   - Relationships
   - Knowledge graphs
   - Reusable concepts

4. **Episodic** (Events)
   - Specific experiences
   - Decision history
   - Outcomes and results
   - Lessons learned

## Agent Communication Flow

### State Management

All agents share a common state:

```typescript
WorkflowState {
  projectId: string
  userId: string
  idea: StartupIdea
  businessStrategy?: BusinessStrategy
  marketResearch?: MarketResearch
  financialProjection?: FinancialProjection
  marketingPlan?: MarketingPlan
  codeGeneration?: CodeGenerationOutput
  qaReport?: QAReport
  projectManagement?: ProjectManagement
  messages: Message[]
  currentStep: string
  status: 'draft' | 'in_progress' | 'completed'
  approvals: ApprovalState
  error?: string
}
```

### Message Queue

Agents communicate via:
- Shared state updates
- Message history
- Event emissions via WebSocket
- Database persistence

## Tool Ecosystem

### CEO Agent Tools
- Business Framework Analysis
- Vision Generator
- Roadmap Planner

### Research Agent Tools
- Tavily Search
- SWOT Analysis
- Competitor Analysis

### Finance Agent Tools
- Revenue Projection
- Expense Forecasting
- Pricing Strategy

### Coding Agent Tools
- Architecture Generator
- Code Generator
- API Designer

### QA Agent Tools
- Test Generator
- Code Quality Analyzer
- Performance Tester

## Real-time Communication

### WebSocket Events

**Client → Server:**
```
startup_idea → Start workflow execution
document_upload → Upload document
search_query → RAG search
approval → Approve/reject outputs
```

**Server → Client:**
```
workflow_started → Execution began
agent_update → Agent progress
message → New message from agent
workflow_complete → Execution finished
error → Workflow error
```

## Security Architecture

### Authentication
- JWT tokens with expiration
- Refresh token rotation
- Secure password hashing (bcrypt)
- Session management

### Authorization
- User-scoped data access
- Project-level isolation
- Role-based access control (RBAC)
- Audit logging

### Data Protection
- SQL injection prevention (Prisma)
- XSS protection
- CSRF tokens
- Input validation
- Rate limiting

## Performance Optimization

### Database
- Indexed queries
- Connection pooling
- Query optimization
- Caching layer (Redis ready)

### API
- Response compression
- Pagination for large datasets
- Lazy loading
- Connection keep-alive

### Frontend
- Code splitting
- Image optimization
- Bundle minification
- Caching strategies

### Vector Search
- HNSW index for Qdrant
- On-disk storage
- Batch operations
- Query caching

## Scalability Considerations

### Horizontal Scaling
- Stateless API servers
- Load balancing
- Database replication
- Vector DB clustering

### Vertical Scaling
- Larger instance types
- Memory optimization
- CPU optimization
- Query tuning

### Caching Strategy
- Redis for sessions
- Vector search caching
- Full-page caching
- API response caching

## Monitoring & Observability

### Application Logging
- Structured logging (Pino)
- Log levels (debug, info, warn, error)
- Request tracing
- Performance metrics

### LLM Tracing
- LangSmith integration
- Token usage tracking
- Latency monitoring
- Cost analysis

### Distributed Tracing
- OpenTelemetry setup
- Trace propagation
- Span collection
- Performance analysis

## Deployment Architecture

### Docker Compose (Development)
- PostgreSQL container
- Qdrant container
- Redis container (optional)
- Backend Express API
- Frontend Next.js

### Kubernetes (Production)
- Backend deployment (3+ replicas)
- Frontend deployment (3+ replicas)
- PostgreSQL StatefulSet
- Qdrant StatefulSet
- Redis deployment
- Ingress controller
- Service mesh (optional)

### CI/CD Pipeline

```
Push to main
    ↓
GitHub Actions
├─ Run tests
├─ Lint code
├─ Build Docker images
├─ Push to registry
└─ Deploy to production
    ├─ Database migrations
    ├─ Blue-green deployment
    └─ Health checks
```

## Error Handling & Recovery

### Agent Failures
- Retry logic with backoff
- Fallback strategies
- Error logging and alerting
- State rollback

### Database Failures
- Connection retry logic
- Transaction rollback
- Data consistency checks
- Backup and recovery

### API Failures
- Graceful degradation
- User-friendly error messages
- Automatic retry
- Incident logging

## Future Architecture Enhancements

1. **Microservices** - Split into domain services
2. **Message Queue** - RabbitMQ/Kafka for async jobs
3. **Machine Learning** - Custom LLM fine-tuning
4. **Graph Database** - Knowledge graph for relationships
5. **Stream Processing** - Real-time data processing
6. **Multi-tenancy** - SaaS capabilities
7. **Custom LLMs** - Fine-tuned models
8. **Advanced Analytics** - Business intelligence

---

For deployment details, see [Deployment Guide](./DEPLOYMENT.md)
