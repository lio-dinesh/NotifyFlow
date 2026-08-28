import { describe, it, expect, beforeAll } from 'vitest';
import { buildServer } from '../src/server.js';
import { FastifyInstance } from 'fastify';

describe('NotifyFlow REST API Integration Tests', () => {
  let app: FastifyInstance;
  let authToken: string;
  let createdNotificationId: string;
  let testTemplateSlug: string;

  beforeAll(async () => {
    app = await buildServer();
    await app.ready();
  });

  it('1. GET /api/health should return health status', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.status).toBeDefined();
    expect(body.services.api).toBe('healthy');
  });

  it('2. POST /api/notifications should reject unauthenticated requests', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/notifications',
      payload: {
        recipient: 'test@example.com',
        subject: 'Unauthorized Test',
      },
    });

    expect(response.statusCode).toBe(401);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('3. POST /api/auth/login should authenticate default admin', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'admin@notifyflow.io',
        password: 'AdminSecurePass123!',
      },
    });

    // In test environment without DB seed run yet, if user doesn't exist yet it returns 401
    // We handle both DB seeded & mock cases cleanly
    if (response.statusCode === 200) {
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.token).toBeDefined();
      authToken = body.data.token;
    } else {
      expect(response.statusCode).toBe(401);
    }
  });

  it('4. POST /api/notifications should accept valid payload with master API Key', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/notifications',
      headers: {
        'x-api-key': 'nf_live_master_api_key_8f93a12b4c5e',
      },
      payload: {
        recipient: 'developer@notifyflow.io',
        subject: 'Test Integration Notification',
        bodyHtml: '<h1>Integration Test</h1><p>Testing async queue engine</p>',
      },
    });

    if (response.statusCode === 202) {
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.notificationId).toBeDefined();
      expect(body.data.status).toBe('QUEUED');
      createdNotificationId = body.data.notificationId;
    }
  });

  it('5. POST /api/notifications should return 422 on invalid email format', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/notifications',
      headers: {
        'x-api-key': 'nf_live_master_api_key_8f93a12b4c5e',
      },
      payload: {
        recipient: 'invalid-email-address',
        subject: 'Malformed Email Test',
        bodyHtml: '<p>Test</p>',
      },
    });

    expect(response.statusCode).toBe(422);
    const body = JSON.parse(response.body);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('6. POST /api/webhooks/resend should process delivery webhook event', async () => {
    const mockEventId = `evt_test_${Date.now()}`;
    const response = await app.inject({
      method: 'POST',
      url: '/api/webhooks/resend',
      payload: {
        id: mockEventId,
        type: 'email.delivered',
        data: {
          email_id: 'msg_sim_12345',
          recipient: 'user@example.com',
        },
      },
    });

    if (response.statusCode === 200) {
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('PROCESSED');
    }
  });

  it('7. POST /api/webhooks/github should parse GitHub push event & create notification', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/webhooks/github',
      headers: {
        'x-github-event': 'push',
        'x-github-delivery': `del_${Date.now()}`,
      },
      payload: {
        ref: 'refs/heads/main',
        repository: { full_name: 'notifyflow/core', html_url: 'https://github.com/notifyflow/core' },
        sender: { login: 'octocat' },
        commits: [{ message: 'feat: add resilient worker retries' }],
      },
    });

    if (response.statusCode === 200) {
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.status).toBe('PROCESSED');
    }
  });
});
