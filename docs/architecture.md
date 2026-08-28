# NotifyFlow System Architecture

NotifyFlow is designed as an asynchronous, event-driven email delivery platform built for resilience, strict input validation, distributed queueing, provider fault tolerance, and real-time observability.

## High-Level Architecture Diagram

```
+-------------------+             +-----------------------+             +-----------------------+
|  React Admin UI   |  HTTPS/JSON |  Fastify REST API     |  BullMQ Job |  Redis Queue Engine   |
|  (Vite + Tailwind)| ----------> |  Gateway              | ----------> |  (email-notifications)|
+-------------------+             +-----------------------+             +-----------------------+
                                           |                                        |
                                           | Prisma ORM                             | Job Retrieval
                                           v                                        v
                                  +-------------------+                     +-------------------+
                                  | PostgreSQL DB     | <------------------ | BullMQ Worker     |
                                  | (Notifications &  |   Update Status     | Process & Retry   |
                                  |  Attempts)        |                     +-------------------+
                                  +-------------------+                               |
                                           ^                                          | Resend API Call
                                           | Resend / GitHub Webhooks                 v
                                  +-------------------+                     +-------------------+
                                  | Webhook Receiver  | <------------------ | Resend Email      |
                                  | Signature Check   |    Events (Sent,    | Provider API      |
                                  +-------------------+    Delivered, Fail) +-------------------+
```

## Core Components Breakdown

1. **REST API Gateway (Fastify + TypeScript)**
   - Fastify web framework for low-latency JSON request parsing.
   - Zod validation schemas (`createNotificationSchema`, `loginSchema`).
   - Dual Authentication: Bearer JWT tokens and `x-api-key` master key verification.
   - Rate limiting via `@fastify/rate-limit` (100 req/min per IP).
   - Centralized JSON error mapping with custom HTTP Exception classes.

2. **Database Layer (PostgreSQL + Prisma ORM)**
   - Models: `User`, `ApiKey`, `Notification`, `DeliveryAttempt`, `EmailTemplate`, `WebhookEvent`, `GitHubEvent`, `AuditLog`.
   - Indexed fields on `recipient`, `status`, `createdAt`, `providerMessageId`, `deliveryId`.

3. **Asynchronous Queue (Redis + BullMQ)**
   - Dedicated `email-notifications` BullMQ queue.
   - Job retries configured with exponential backoff (`delay: 2000ms`, 3 max attempts).
   - Prevents blocking client HTTP requests while ensuring at-least-once delivery guarantees.

4. **Background Worker Engine (`emailWorker.ts`)**
   - Independent background worker process (scalable to multiple concurrent instances).
   - Enforces a finite state machine: `QUEUED` -> `PROCESSING` -> `SENT` | `FAILED`.
   - Creates granular `DeliveryAttempt` logs per retry attempt with latency measurement.

5. **Resend & Webhook Engine**
   - Resend SDK client integration with simulated fallback mode for zero-credential local development.
   - Svix signature validation for Resend webhook events.
   - HMAC SHA-256 signature verification for GitHub webhooks.
   - Idempotent event processing via unique `eventId` and `deliveryId` constraints.

6. **Admin Dashboard (React + Vite + Tailwind CSS)**
   - Dark-first modern SaaS dashboard.
   - Metrics cards, Recharts 7-day trend charts, real-time 5-second auto-refresh.
   - Interactive email playground and raw payload drawer.
