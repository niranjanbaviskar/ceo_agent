# API Documentation

## Authentication

### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}

Response 200:
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}

Response 200:
{
  "success": true,
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Get Current User
```
GET /api/auth/me
Authorization: Bearer jwt_token_here

Response 200:
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  }
}
```

## Projects

### Create Project
```
POST /api/projects
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "title": "AI Marketing Platform",
  "description": "Platform for AI-powered marketing automation",
  "idea": "{\"title\": \"...\", \"description\": \"...\", ...}"
}

Response 200:
{
  "success": true,
  "project": {
    "id": "project_id",
    "userId": "user_id",
    "title": "AI Marketing Platform",
    "status": "ACTIVE",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### Get All Projects
```
GET /api/projects
Authorization: Bearer jwt_token_here

Response 200:
{
  "projects": [
    {
      "id": "project_id",
      "title": "AI Marketing Platform",
      "status": "ACTIVE",
      "workflows": [...],
      "_count": {
        "workflows": 2,
        "tasks": 15,
        "documents": 5
      }
    }
  ]
}
```

### Get Project Details
```
GET /api/projects/:projectId
Authorization: Bearer jwt_token_here

Response 200:
{
  "project": {
    "id": "project_id",
    "title": "AI Marketing Platform",
    "description": "...",
    "status": "ACTIVE",
    "workflows": [...],
    "tasks": [...],
    "reports": [...],
    "documents": [...]
  }
}
```

## Workflows

### Execute Workflow
```
POST /api/projects/:projectId/execute
Authorization: Bearer jwt_token_here
Content-Type: application/json

Response 200:
{
  "success": true,
  "workflow": {
    "id": "workflow_id",
    "projectId": "project_id",
    "name": "Startup Analysis",
    "status": "IN_PROGRESS",
    "input": {...},
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "message": "Workflow started, processing your startup idea"
}
```

## Documents & RAG

### Upload Document
```
POST /api/projects/:projectId/documents
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "title": "Market Research PDF",
  "content": "Document content...",
  "type": "pdf",
  "source": "user-upload"
}

Response 200:
{
  "success": true,
  "document": {
    "id": "document_id",
    "projectId": "project_id",
    "title": "Market Research PDF",
    "type": "pdf",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### Search Documents (RAG)
```
POST /api/projects/:projectId/search
Authorization: Bearer jwt_token_here
Content-Type: application/json

{
  "query": "What is the market size for SaaS?",
  "type": "semantic"
}

Response 200:
{
  "success": true,
  "results": [
    {
      "id": "chunk_id",
      "content": "Relevant content from documents...",
      "similarity": 0.87,
      "metadata": {
        "documentId": "doc_id",
        "source": "document_title"
      }
    }
  ],
  "context": "Combined context from top results..."
}
```

## Memory

### Get Project Memories
```
GET /api/projects/:projectId/memories
Authorization: Bearer jwt_token_here

Response 200:
{
  "success": true,
  "memories": [
    {
      "type": "LONG_TERM",
      "content": "Stored memory content...",
      "metadata": {...}
    }
  ]
}
```

## Error Handling

### Error Response Format
```json
{
  "error": "Error message describing what went wrong",
  "code": "ERROR_CODE",
  "details": "Additional error context"
}
```

### Common Status Codes
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## Rate Limiting

Rate limits (to be implemented):
- 100 requests per minute per user
- 10 concurrent requests
- 5MB payload size limit

## Socket.IO Events

### Client to Server
```javascript
// Send startup idea via WebSocket
socket.emit('startup_idea', {
  projectId: 'project_id',
  content: 'My startup idea is...'
});
```

### Server to Client
```javascript
// Receive workflow updates
socket.on('workflow_started', (data) => {
  console.log('Workflow started:', data.projectId);
});

socket.on('agent_update', (data) => {
  console.log('Agent:', data.agent, 'Status:', data.status);
});

socket.on('workflow_complete', (data) => {
  console.log('Workflow completed:', data.output);
});
```

## Examples

### Complete Workflow: Create Project and Execute

```bash
# 1. Register
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'

# Response: { "token": "...", "user": { ... } }

# 2. Create Project
curl -X POST http://localhost:3001/api/projects \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "AI Marketing Platform",
    "description": "Automate marketing with AI",
    "idea": "{\"title\": \"AI Marketing\", \"description\": \"...\"}"
  }'

# Response: { "project": { "id": "..." } }

# 3. Execute Workflow
curl -X POST http://localhost:3001/api/projects/{projectId}/execute \
  -H "Authorization: Bearer {token}"

# Response: { "workflow": { "id": "..." } }

# 4. Search Knowledge Base
curl -X POST http://localhost:3001/api/projects/{projectId}/search \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How should we price our product?",
    "type": "semantic"
  }'
```

## WebSocket Connection Example

```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3001');

socket.on('connect', () => {
  console.log('Connected');
  
  // Send startup idea
  socket.emit('startup_idea', {
    projectId: 'project_id',
    content: 'Build an AI chatbot for customer support'
  });
});

socket.on('agent_update', (data) => {
  console.log(`${data.agent}: ${data.message}`);
});

socket.on('workflow_complete', (data) => {
  console.log('Workflow completed!', data.output);
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});
```

---

For more information, see [Architecture Documentation](./ARCHITECTURE.md)
