# NotifyFlow API Reference

All requests require authentication via header: `x-api-key: <YOUR_API_KEY>` or `Authorization: Bearer <JWT_TOKEN>`.

Interactive Swagger UI is available locally at `http://localhost:3001/docs`.

---

## Endpoints Summary

### Health Check
- **`GET /api/health`** (Public)
  - Returns component health status (API, Database, Redis, Worker).

### Authentication
- **`POST /api/auth/login`**
  - Payload: `{ "email": "admin@notifyflow.io", "password": "..." }`
  - Returns JWT authentication token.
- **`GET /api/auth/api-keys`**
  - List active API keys for user.
- **`POST /api/auth/api-keys`**
  - Create new API client key.

### Notifications
- **`POST /api/notifications`**
  - Queue an email notification.
  - Payload:
    ```json
    {
      "recipient": "user@example.com",
      "templateId": "welcome-email",
      "variables": {
        "name": "Sarah",
        "companyName": "Acme Inc"
      }
    }
    ```
- **`GET /api/notifications`**
  - List notifications with pagination and search.
  - Query params: `page`, `limit`, `status`, `search`.
- **`GET /api/notifications/:id`**
  - Fetch single notification timeline and attempts log.
- **`POST /api/notifications/:id/retry`**
  - Re-enqueue failed notification job.
- **`DELETE /api/notifications/:id`**
  - Cancel queued notification.

### Webhooks
- **`POST /api/webhooks/resend`**
  - Receives Resend webhook delivery events.
- **`POST /api/webhooks/github`**
  - Receives GitHub events (`push`, `pull_request`, `issues`, `release`).

### Statistics
- **`GET /api/stats/overview`**
  - Aggregated metrics (total, delivered, failed, delivery rate, queue depth).
- **`GET /api/stats/delivery`**
  - 7-day daily trend stats.
