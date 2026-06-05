# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Clone & Setup
```bash
cd ~/Desktop/"Gen AI"/ceo_agent
cp .env.example .env
```

### Step 2: Configure Environment
Edit `.env` with your API keys:
```env
OPENAI_API_KEY=sk-your-key-here
GROQ_API_KEY=your-groq-key
DATABASE_URL=postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require
```

**Get your Neon connection string:**
1. Visit [neon.tech](https://neon.tech/) and create a free account
2. Create a new project
3. Copy the connection string from the dashboard
4. Paste into DATABASE_URL above

### Step 3: Start Services
```bash
# Update Neon connection string in .env first!
docker-compose up -d
```

**Note:** PostgreSQL service removed since we're using Neon (serverless). Only Qdrant, Redis, and your app services run locally.

### Step 4: Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Database Admin**: Connect to localhost:5432

### Step 5: Register & Create Project
1. Visit http://localhost:3000
2. Click "Register"
3. Fill in details
4. Login
5. Create a new project
6. Describe your startup idea
7. Watch AI analyze it in real-time!

## 📁 Project Structure Quick Reference

```
ceo_agent/
├── backend/          # Node.js + Express + LangGraph
│   └── src/
│       ├── agents/   # 7 AI agents
│       ├── api/      # REST endpoints
│       ├── graph/    # LangGraph supervisor
│       └── rag/      # Semantic search
├── frontend/         # Next.js + React
│   └── src/
│       ├── app/      # Pages
│       ├── components/
│       └── services/ # API calls
├── docs/             # Documentation
├── infra/            # Kubernetes configs
└── docker-compose.yml
```

## 🤖 What the AI Does

Your startup idea flows through 7 specialized agents:

1. **CEO Agent** → Business Strategy
2. **Research Agent** → Market Analysis
3. **Finance Agent** → Financial Projections
4. **Marketing Agent** → Marketing Plan
5. **Coding Agent** → MVP Code
6. **QA Agent** → Quality Assurance
7. **Project Manager Agent** → Roadmap

Each agent:
- Plans their analysis
- Executes specialized tools
- Reflects on the output
- Improves iteratively

## 📊 Example Startup Idea

Try this startup concept:
```
"An AI-powered platform that helps non-technical founders build 
their MVP without coding. It uses natural language to convert 
business requirements into working software. Target market is 
indie hackers and solopreneurs aged 25-40 with tech ideas but 
no engineering skills. We'll use a freemium model with AI-powered 
MVP generation and manual dev support for premium tier."
```

## 🔌 API Quick Reference

### Create Project
```bash
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Startup",
    "description": "A description",
    "idea": "{...}"
  }'
```

### Execute Workflow
```bash
curl -X POST http://localhost:3001/api/projects/PROJECT_ID/execute \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Search Knowledge Base
```bash
curl -X POST http://localhost:3001/api/projects/PROJECT_ID/search \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "market size", "type": "semantic"}'
```

## 🛠️ Development Commands

### Backend
```bash
cd backend
npm install          # Install dependencies
npm run dev         # Development server
npm run build       # Build for production
npm run test        # Run tests
npm run lint        # Lint code
```

### Frontend
```bash
cd frontend
npm install          # Install dependencies
npm run dev         # Development server
npm run build       # Build for production
npm run lint        # Lint code
```

### Database
```bash
npx prisma studio  # Visual database editor
npx prisma migrate dev  # Create migration
npx prisma generate     # Generate Prisma client
```

## 🔍 Understanding the Architecture

```
User Input
    ↓
Frontend (Next.js)
    ↓
REST API (Express)
    ↓
Supervisor Agent (LangGraph)
    ├─→ CEO Agent with Tools
    ├─→ Research Agent with Tools
    ├─→ Finance Agent with Tools
    ├─→ Marketing Agent with Tools
    ├─→ Coding Agent with Tools
    ├─→ QA Agent with Tools
    └─→ Project Manager Agent with Tools
    ↓
Database (Neon - Serverless PostgreSQL)
Vector DB (Qdrant)
    ↓
Reports & Memory Storage
```

## 📚 Documentation

- **README.md** - Full overview and features
- **ARCHITECTURE.md** - System design details
- **API.md** - All endpoints documented
- **DEPLOYMENT.md** - Production deployment guide

## 🚨 Common Issues & Solutions

### Port Already in Use
```bash
# Free port 3000 or 3001
lsof -ti:3000 | xargs kill -9
```

### Database Connection Error
```bash
# Verify Neon connection string
# 1. Check DATABASE_URL in .env is correct
# 2. Ensure your Neon project is running
# 3. Check if your IP is whitelisted (usually auto-allowed)

# View backend logs for connection errors
docker logs ai_startup_backend
```

### API Not Responding
```bash
# Check backend status
curl http://localhost:3001/health

# View backend logs
docker logs ai_startup_backend
```

### WebSocket Issues
- Ensure Socket.IO is connected
- Check NEXT_PUBLIC_WS_URL in frontend
- Verify CORS in backend

## 💡 Next Steps

1. **Customize Agents** - Modify agent prompts in `/backend/src/agents/`
2. **Add Tools** - Create new tools in `/backend/src/utils/`
3. **Extend RAG** - Add more documents for semantic search
4. **Deploy** - Follow DEPLOYMENT.md for production
5. **Monitor** - Set up LangSmith for agent tracing

## 🤝 Contributing

To extend the system:

1. Create new agent file in `backend/src/agents/`
2. Implement `Plan → Execute → Reflect` pattern
3. Add agent to supervisor graph in `backend/src/graph/supervisor.ts`
4. Create tools in `backend/src/utils/`
5. Add API endpoints in `backend/src/api/`
6. Test and document

## 🎓 Learning Resources

- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [LangChain Documentation](https://python.langchain.com/)
- [Qdrant Vector DB](https://qdrant.tech/)
- [Prisma ORM](https://www.prisma.io/)
- [Next.js Guide](https://nextjs.org/docs)

## 🔒 Security Checklist

Before production:
- [ ] Change default passwords
- [ ] Set strong JWT secret
- [ ] Enable HTTPS
- [ ] Configure CORS
- [ ] Set environment variables
- [ ] Enable database encryption
- [ ] Configure backups
- [ ] Set up monitoring

## 📈 Performance Tips

- Use Docker for consistency
- Enable query caching
- Optimize Qdrant vectors
- Implement connection pooling
- Use CDN for static assets
- Monitor API response times

## ❓ FAQ

**Q: How long does a workflow take?**
A: Typically 2-5 minutes depending on LLM latency

**Q: Can I modify agent outputs?**
A: Yes! Agents accept feedback during approval checkpoints

**Q: How much does it cost to run?**
A: Depends on LLM API usage. Budget ~$0.10-$1 per workflow

**Q: Can agents work in parallel?**
A: Yes! The supervisor can parallelize independent agents

**Q: How do I add a new agent?**
A: Create agent file, implement logic, add to supervisor graph

## 🆘 Support

- Check documentation first
- Review existing code examples
- Check GitHub issues
- Review agent logs for errors
- Use LangSmith for debugging

---

**Ready to build? Start with step 1 and you'll have a running AI system in minutes!**

**Questions?** Review the comprehensive docs in `/docs/` folder.
