# NotifyFlow Security Implementation

1. **Secrets Management**: Secrets like `RESEND_API_KEY`, `JWT_SECRET`, and `DATABASE_URL` are strictly stored in environment variables and never exposed to client-side code.
2. **API Authentication**: Dual layer support with `Bearer` JWT tokens (with bcrypt password hashing) and scoped `x-api-key` headers.
3. **Rate Limiting**: Configured via `@fastify/rate-limit` (max 100 requests / min).
4. **Input Sanitization & Validation**: Zod schema validation enforces strict type constraints on all request bodies.
5. **Webhook Signature Verification**: Uses Svix for Resend webhooks and HMAC SHA-256 for GitHub webhooks to prevent spoofed event injections.
6. **Database Protection**: Prisma ORM parameterized queries eliminate SQL injection vulnerabilities.
