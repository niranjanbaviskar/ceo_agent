# Deployment Guide

## Prerequisites

- Docker & Docker Compose (for containerized deployment)
- Neon Database account (free tier at https://neon.tech/)
- Node.js 20+
- OpenAI/Groq API keys
- GitHub Actions (for CI/CD)
- Cloud provider account (AWS, GCP, Azure, or self-hosted)

## Local Development

### Quick Start with Docker Compose

```bash
# 1. Clone repository
git clone https://github.com/yourusername/ai-startup-os.git
cd ai-startup-os

# 2. Setup Neon database
# - Visit https://neon.tech/ and create a free account
# - Create a new project and copy the connection string

# 3. Setup environment
cp .env.example .env
# Edit .env with your Neon DATABASE_URL and API keys

# 4. Start services
docker-compose up -d

# 5. Run database migrations
docker exec ai_startup_backend npx prisma db push

# 6. Access application
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

### Manual Local Setup

```bash
# 1. Get Neon connection string from https://console.neon.tech/
# 2. Set DATABASE_URL environment variable
export DATABASE_URL="postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require"

# Install dependencies
npm install

# Setup Qdrant (in separate terminal)
docker run -p 6333:6333 qdrant/qdrant

# Backend
cd backend
npm install
npx prisma db push  # Sync schema with Neon
npm run dev

# Frontend (in another terminal)
cd frontend
npm install
npm run dev
```

## Production Deployment

### Option 1: Docker Compose (Small Scale)

```bash
# Production-grade docker-compose
docker-compose -f docker-compose.prod.yml up -d

# Verify services
docker-compose ps
docker logs ai_startup_backend
```

### Option 2: Kubernetes (Recommended)

#### Setup Kubernetes Cluster

```bash
# Using AWS EKS
eksctl create cluster --name ai-startup-os --region us-east-1

# Using Google GKE
gcloud container clusters create ai-startup-os --region us-central1

# Using Azure AKS
az aks create --resource-group myResourceGroup --name ai-startup-os
```

#### Deploy to Kubernetes

```bash
# Build and push images
docker build -t myregistry/ai-startup-backend backend/
docker build -t myregistry/ai-startup-frontend frontend/
docker push myregistry/ai-startup-backend
docker push myregistry/ai-startup-frontend

# Create namespace
kubectl create namespace ai-startup

# Create secrets
kubectl create secret generic ai-startup-secrets \
  --from-literal=openai-api-key=sk-... \
  --from-literal=jwt-secret=your-secret \
  -n ai-startup

# Deploy (PostgreSQL moved to Neon, no longer deployed to K8s)
kubectl apply -f infra/k8s/qdrant-statefulset.yaml
kubectl apply -f infra/k8s/backend-deployment.yaml
kubectl apply -f infra/k8s/frontend-deployment.yaml
kubectl apply -f infra/k8s/ingress.yaml

# Verify deployment
kubectl get pods -n ai-startup
kubectl get svc -n ai-startup
```

### Option 3: Cloud Provider (AWS ECS, Google Cloud Run, etc.)

#### AWS ECS

```bash
# Push to ECR
aws ecr create-repository --repository-name ai-startup-backend
aws ecr create-repository --repository-name ai-startup-frontend

# Tag and push
docker tag ai-startup-backend:latest [account].dkr.ecr.[region].amazonaws.com/ai-startup-backend:latest
docker push [account].dkr.ecr.[region].amazonaws.com/ai-startup-backend:latest

# Create ECS task definitions
aws ecs register-task-definition --cli-input-json file://backend-task.json
aws ecs register-task-definition --cli-input-json file://frontend-task.json

# Create ECS service
aws ecs create-service --cluster ai-startup-cluster \
  --service-name backend \
  --task-definition ai-startup-backend
```

#### Google Cloud Run

```bash
# Build and push
gcloud builds submit --tag gcr.io/[project]/ai-startup-backend backend/
gcloud builds submit --tag gcr.io/[project]/ai-startup-frontend frontend/

# Deploy
gcloud run deploy ai-startup-backend \
  --image gcr.io/[project]/ai-startup-backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars DATABASE_URL=postgresql://[user]:[pass]@[host].neon.tech:5432/[dbname]?sslmode=require

gcloud run deploy ai-startup-frontend \
  --image gcr.io/[project]/ai-startup-frontend \
  --platform managed \
  --region us-central1
```

## Database Setup

### Neon Database Initialization

```bash
# Ensure DATABASE_URL is set with your Neon connection string
export DATABASE_URL="postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require"

# Sync schema with Neon
npx prisma db push

# Seed data (optional)
npx prisma db seed

# View database in Neon console
# https://console.neon.tech/
```

### Neon-Managed Backups

Neon automatically handles:
- Point-in-time restore (up to 7 days for free tier)
- Automated daily backups
- High availability replication

```bash
# For additional backups, use Prisma exports
# or Neon's built-in backup features in the console
```

## Vector Database (Qdrant)

### Setup Qdrant

```bash
# Docker
docker run -p 6333:6333 -v qdrant_storage:/qdrant/storage qdrant/qdrant

# Kubernetes
kubectl apply -f infra/k8s/qdrant-statefulset.yaml

# Cloud (Qdrant Cloud)
# https://cloud.qdrant.io/
```

### Create Collection

```bash
curl -X PUT "http://localhost:6333/collections/ai_startup_documents" \
  -H "Content-Type: application/json" \
  -d '{
    "vectors": {
      "size": 1536,
      "distance": "Cosine"
    }
  }'
```

## Environment Configuration

### Production Environment Variables

```env
# Database (Neon - Serverless PostgreSQL)
DATABASE_URL=postgresql://[user]:[pass]@[host].neon.tech:5432/[dbname]?sslmode=require
REDIS_URL=redis://[host]:6379

# LLM APIs
OPENAI_API_KEY=sk-[key]
GROQ_API_KEY=[key]
TAVILY_API_KEY=[key]
SERPER_API_KEY=[key]

# Vector DB
QDRANT_URL=http://[host]:6333
QDRANT_API_KEY=[api-key]

# Authentication
JWT_SECRET=[generate-random-secret]
JWT_EXPIRY=24h
OAUTH_GOOGLE_CLIENT_ID=[id]
OAUTH_GOOGLE_CLIENT_SECRET=[secret]

# Storage
CLOUDINARY_CLOUD_NAME=[name]
CLOUDINARY_API_KEY=[key]
CLOUDINARY_API_SECRET=[secret]

# Observability
LANGSMITH_API_KEY=[key]
LANGSMITH_PROJECT=ai-startup-os
OTEL_EXPORTER_OTLP_ENDPOINT=http://[host]:4318

# Email
GMAIL_CLIENT_ID=[id]
GMAIL_CLIENT_SECRET=[secret]
GMAIL_REFRESH_TOKEN=[token]

# Server
BACKEND_PORT=3001
BACKEND_HOST=0.0.0.0
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_WS_URL=wss://api.yourdomain.com
```

## SSL/TLS Setup

### Let's Encrypt with Nginx

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Generate certificate
sudo certbot certonly --nginx -d yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

### AWS Certificate Manager

```bash
# Request certificate
aws acm request-certificate \
  --domain-name yourdomain.com \
  --subject-alternative-names *.yourdomain.com
```

## Reverse Proxy Setup

### Nginx Configuration

```nginx
upstream backend {
  server localhost:3001;
}

upstream frontend {
  server localhost:3000;
}

server {
  listen 443 ssl http2;
  server_name api.yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

  location / {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}

server {
  listen 443 ssl http2;
  server_name yourdomain.com;

  ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

  location / {
    proxy_pass http://frontend;
  }
}
```

## Monitoring & Logging

### Application Monitoring

```bash
# View logs
docker logs ai_startup_backend
kubectl logs deployment/backend -n ai-startup

# Monitor metrics
prometheus # configure prometheus.yml
grafana # visualize metrics
```

### LangSmith Dashboard

```bash
# Access LangSmith
# https://smith.langchain.com
# Set LANGSMITH_API_KEY and LANGSMITH_PROJECT env vars
```

### Alerting

```yaml
# Alert rules (prometheus)
groups:
  - name: ai-startup
    rules:
      - alert: HighErrorRate
        expr: rate(errors_total[5m]) > 0.05
        for: 10m
      - alert: DatabaseDown
        expr: up{job="postgres"} == 0
```

## Scaling Strategy

### Horizontal Scaling

```bash
# Scale backend replicas
kubectl scale deployment/backend --replicas=5 -n ai-startup

# Scale frontend replicas
kubectl scale deployment/frontend --replicas=3 -n ai-startup

# Database scaling (Neon)
# Neon automatically scales compute resources
# Upgrade plan in Neon console for higher limits
# https://console.neon.tech/
```

### Load Balancing

```bash
# AWS ALB
aws elbv2 create-load-balancer --name ai-startup-alb

# Google Load Balancer
gcloud compute load-balancers create ai-startup-lb

# Nginx
upstream api {
  least_conn;
  server backend-1:3001;
  server backend-2:3001;
  server backend-3:3001;
}
```

### Auto-Scaling

```yaml
# Kubernetes HPA
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: backend-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: backend
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

## Backup & Disaster Recovery

### Neon Backups

Neon provides built-in backup features:
- Point-in-time restore (PITR) up to 7 days
- Automated daily backups
- Automatic failover with HA replicas

```bash
# For additional backups, use Neon console or API
# https://console.neon.tech/app/projects

# Or export data via Prisma
npx prisma db pull  # Get latest schema
```

### RTO/RPO Targets

- **RTO** (Recovery Time Objective): < 15 minutes (Neon automatic failover)
- **RPO** (Recovery Point Objective): < 1 minute (continuous replication)

## Upgrades & Rollback

### Blue-Green Deployment

```bash
# Deploy new version to green environment
kubectl apply -f deployment-v2.0.yaml

# Test green environment
# Switch traffic from blue to green
kubectl patch service backend -p '{"spec":{"selector":{"version":"v2.0"}}}'

# Rollback if needed
kubectl patch service backend -p '{"spec":{"selector":{"version":"v1.0"}}}'
```

### Database Migrations

```bash
# Set your Neon connection string
export DATABASE_URL="postgresql://user:password@host.neon.tech:5432/dbname?sslmode=require"

# Apply schema changes to Neon
npx prisma db push

# Create migration file (for version control)
npx prisma migrate dev --name migration_name

# Verify schema
npx prisma db pull

# Rollback if needed
npx prisma migrate resolve --rolled-back migration_name
```

## Performance Tuning

### Database Optimization (Neon)

Neon automatically handles:
- Index creation based on query patterns
- Autovacuum optimization
- Query performance analysis via console

```bash
# View performance insights
# https://console.neon.tech/ -> Your Project -> Monitoring

# Manual connection optimization
npx prisma db execute --stdin < schema-optimization.sql
```

### API Performance

```bash
# Enable compression
gzip on;
gzip_types text/plain application/json;

# Cache headers
add_header Cache-Control "public, max-age=3600";

# Connection limits
worker_connections 4096;
```

## Cost Optimization

### Infrastructure Costs

- Use reserved instances for predictable load
- Implement auto-scaling to match demand
- Use spot instances for non-critical workloads
- Optimize data transfer costs

### LLM API Costs

- Use cheaper models for non-critical tasks
- Implement caching for repeated queries
- Batch API calls where possible
- Monitor token usage

## Checklist for Production Deployment

- [ ] Environment variables configured
- [ ] SSL/TLS certificates installed
- [ ] Database backups automated
- [ ] Monitoring and alerting set up
- [ ] Load balancing configured
- [ ] Health checks implemented
- [ ] Logging aggregated
- [ ] Error tracking enabled
- [ ] Security scanning configured
- [ ] Performance baselines established
- [ ] Disaster recovery plan tested
- [ ] Runbook documentation completed
- [ ] Team trained on operations
- [ ] Incident response procedures defined

---

For more information, see [Architecture Documentation](./ARCHITECTURE.md)
