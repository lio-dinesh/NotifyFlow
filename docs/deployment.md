# NotifyFlow Production Deployment Guide

## Docker Compose Deployment

```bash
# Clone Repository
git clone https://github.com/lio-dinesh/NotifyFlow.git
cd NotifyFlow

# Configure Production Environment Variables
cp .env.example .env

# Build and start all services
docker compose up --build -d

# Verify Container Health
docker compose ps
```

## Architecture Production Services
1. **`postgres`**: Internal PostgreSQL Database
2. **`redis`**: Internal Redis Queue instance
3. **`api`**: Fastify REST API on port 3001
4. **`worker`**: Standalone BullMQ Worker process
5. **`web`**: Nginx static server hosting React Vite build on port 8080
