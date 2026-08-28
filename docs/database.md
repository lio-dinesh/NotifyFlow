# NotifyFlow Database Schema & Migration Guide

NotifyFlow uses PostgreSQL as its core data store with Prisma ORM.

## Entity Relationship Summary

- **`User`**: Admin user profile & authentication.
- **`ApiKey`**: API Client keys associated with Users (`1:N`).
- **`Notification`**: Core notification records (`1:N` with `DeliveryAttempt`).
- **`DeliveryAttempt`**: Granular retry attempt logs (`1:N` with `Notification`).
- **`EmailTemplate`**: Reusable email templates (`1:N` with `Notification`).
- **`WebhookEvent`**: Stores Resend webhooks for idempotency.
- **`GitHubEvent`**: Stores GitHub webhook deliveries.
- **`AuditLog`**: Security audit log.

## Running Migrations

```bash
# Generate Prisma Client
npm run prisma:generate

# Run DB Migrations
npm run prisma:migrate

# Seed Database
npm run prisma:seed
```
