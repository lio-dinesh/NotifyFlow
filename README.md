# NotifyFlow — Asynchronous Email Delivery & Notification Platform

![NotifyFlow Banner](https://img.shields.io/badge/NotifyFlow-v1.0.0-6366f1?style=for-the-badge&logo=fastify&logoColor=white)
![Build Status](https://img.shields.io/badge/Build-Passing-10b981?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

**NotifyFlow** is a production-style asynchronous email delivery platform built with Node.js, Fastify, TypeScript, Redis, BullMQ, PostgreSQL, Prisma ORM, Resend API, and React.

It receives notification requests through a REST API, validates payloads using Zod, places email jobs into BullMQ asynchronous queues, processes them with background workers, delivers emails via Resend, tracks delivery lifecycle through webhooks, and visualizes system health in a dark-first SaaS admin dashboard.

---

## 🌟 Key Capabilities & Features

- **Asynchronous Queue Engine**: Distributed job processing powered by Redis & BullMQ.
- **Resilient Retry Mechanism**: Exponential backoff retry strategy for transient provider errors.
- **Transactional Email System**: Resend API integration with built-in mock fallback for offline development.
- **Template Engine**: Handlebars-style dynamic variable interpolation (`{{ name }}`, `{{ companyName }}`).
- **Webhook Verification & Idempotency**: Svix signature validation for Resend webhooks and HMAC SHA-256 for GitHub webhooks.
- **Real-Time Admin Dashboard**: Dark-first UI built with React, Vite, Tailwind CSS, Lucide icons, and Recharts.
- **Interactive Email Playground**: Test end-to-end email delivery directly from the dashboard.
- **GitHub Event Integration**: Converts GitHub `push`, `pull_request`, `issues`, and `release` events into formatted email alerts.
- **OpenAPI / Swagger Documentation**: Interactive API documentation generated at `/docs`.
- **Docker Ready**: One-command orchestration with `docker-compose.yml`.

---

## 🏗️ System Architecture

```
                                      +-------------------------+
                                      |   React SaaS Dashboard  |
                                      |   (Vite + Tailwind CSS) |
                                      +-------------------------+
                                                   |
                                                   | HTTPS / JSON
                                                   v
                                      +-------------------------+
                                      |  Fastify REST API       |
                                      |  (Zod + Auth + RateLim) |
                                      +-------------------------+
                                         /                   \
                        Prisma / SQL    /                     \ Enqueue Job
                                       v                       v
                          +------------------+         +------------------+
                          | PostgreSQL DB    |         | Redis / BullMQ   |
                          | (Notifications,  |         | (email-queue)    |
                          |  Templates, Logs)|         +------------------+
                          +------------------+                  |
                                   ^                            | Job Process
                                   | Webhook Updates            v
                          +------------------+         +------------------+
                          | Webhook Engine   | <------ | Background Worker|
                          | (Svix / HMAC)    | Resend  | Resend Email API |
                          +------------------+ Events  +------------------+
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
| ----- | ------------ |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons, Axios |
| **Backend API** | Node.js, Fastify, TypeScript, Zod, `@fastify/rate-limit`, `@fastify/swagger` |
| **Database** | PostgreSQL, Prisma ORM |
| **Queue & Worker** | Redis 7, BullMQ |
| **Email Provider** | Resend API SDK, Svix Webhook Verification |
| **Testing** | Vitest, Supertest |
| **DevOps** | Docker, Docker Compose, Nginx |

---

## ⚡ Quickstart Guide

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (or local PostgreSQL and Redis)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/lio-dinesh/NotifyFlow.git
cd NotifyFlow

# Install dependencies across all workspaces
cmd /c npm install

# Copy environment variables
cp .env.example .env
```

### 3. Database Setup
```bash
# Generate Prisma Client
cmd /c npm run prisma:generate

# Run DB Migrations
cmd /c npm run prisma:migrate

# Seed initial admin user and default email templates
cmd /c npm run prisma:seed
```

### 4. Running Locally
```bash
# Start Backend REST API (Port 3001)
cmd /c npm run dev:api

# Start Background Email Worker
cmd /c npm run dev:worker

# Start Frontend Admin Dashboard (Port 5173)
cmd /c npm run dev:web
```

---

## 🐳 Docker Deployment

To launch PostgreSQL, Redis, Fastify API, BullMQ Worker, and Nginx Web Dashboard with a single command:

```bash
docker compose up --build -d
```

Access the dashboard at `http://localhost:8080` and API docs at `http://localhost:3001/docs`.

---

## 🧪 Testing

Run automated API and validation tests:

```bash
cmd /c npm run test
```

---

## 📖 Comprehensive Documentation

Find detailed technical documentation in the `docs/` directory:
- [Architecture Guide](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/architecture.md)
- [API Reference](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/api.md)
- [Database Schema](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/database.md)
- [Webhook Setup](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/webhook.md)
- [Deployment Guide](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/deployment.md)
- [Security Policy](file:///c:/Users/Dinesh%20G/Documents/NotifyFlow/docs/security.md)

---

## 📄 License

Distributed under the MIT License.
