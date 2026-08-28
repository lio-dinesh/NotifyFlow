# Resend & GitHub Webhook Integration

## Resend Webhooks
Resend webhook endpoint: `POST /api/webhooks/resend`
- Verifies Svix signatures using header `svix-signature` and `RESEND_WEBHOOK_SECRET`.
- Handles `email.sent`, `email.delivered`, `email.bounced`, `email.failed`, `email.complained`.
- Ensures idempotent updates using `WebhookEvent.eventId`.

## GitHub Webhooks
GitHub webhook endpoint: `POST /api/webhooks/github`
- Verifies HMAC SHA-256 signatures using header `x-hub-signature-256` and `GITHUB_WEBHOOK_SECRET`.
- Supported events: `push`, `pull_request`, `issues`, `release`.
- Automatically maps event details to the `github-event` template and enqueues an email job to `ADMIN_EMAIL`.
