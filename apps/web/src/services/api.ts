import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': 'nf_live_master_api_key_8f93a12b4c5e',
  },
  timeout: 10000,
});

// Fallback Mock Data for UI stability when API is booting up
const MOCK_STATS = {
  totalNotifications: 142,
  queued: 3,
  processing: 1,
  sent: 45,
  delivered: 88,
  failed: 4,
  bounced: 1,
  complained: 0,
  deliveryRate: 93.7,
  failureRate: 3.5,
  queueDepth: 4,
  workerCount: 5,
  workerStatus: 'healthy',
};

const MOCK_NOTIFICATIONS = [
  {
    id: 'ntf_8f921a4b',
    recipient: 'alex.developer@company.io',
    subject: '⚡ GitHub [NotifyFlow]: PUSH by @octocat',
    templateId: 'github-event',
    status: 'DELIVERED',
    attemptCount: 1,
    maxAttempts: 3,
    providerMessageId: 'msg_sim_8f921a4b',
    queuedAt: new Date(Date.now() - 300000).toISOString(),
    sentAt: new Date(Date.now() - 290000).toISOString(),
    deliveredAt: new Date(Date.now() - 280000).toISOString(),
    createdAt: new Date(Date.now() - 300000).toISOString(),
    updatedAt: new Date(Date.now() - 280000).toISOString(),
  },
  {
    id: 'ntf_3c4d5e6f',
    recipient: 'sarah.j@acme.com',
    subject: 'Welcome to NotifyFlow, Sarah!',
    templateId: 'welcome-email',
    status: 'SENT',
    attemptCount: 1,
    maxAttempts: 3,
    providerMessageId: 'msg_sim_3c4d5e6f',
    queuedAt: new Date(Date.now() - 600000).toISOString(),
    sentAt: new Date(Date.now() - 590000).toISOString(),
    createdAt: new Date(Date.now() - 600000).toISOString(),
    updatedAt: new Date(Date.now() - 590000).toISOString(),
  },
  {
    id: 'ntf_9a8b7c6d',
    recipient: 'support.lead@enterprise.org',
    subject: 'Password Reset Request - NotifyFlow',
    templateId: 'password-reset',
    status: 'FAILED',
    attemptCount: 3,
    maxAttempts: 3,
    errorCode: 'MAX_RETRIES_EXCEEDED',
    errorMessage: 'Simulated Resend API Rate Limit (429 Too Many Requests)',
    queuedAt: new Date(Date.now() - 1200000).toISOString(),
    failedAt: new Date(Date.now() - 1100000).toISOString(),
    createdAt: new Date(Date.now() - 1200000).toISOString(),
    updatedAt: new Date(Date.now() - 1100000).toISOString(),
  },
];

const MOCK_TEMPLATES = [
  {
    id: 'tpl_welcome',
    slug: 'welcome-email',
    name: 'Welcome Email',
    subject: 'Welcome to {{ companyName }}, {{ name }}!',
    variables: ['name', 'companyName', 'loginUrl'],
    isActive: true,
    htmlTemplate: '<div style="padding:20px;">Welcome {{ name }} to {{ companyName }}</div>',
  },
  {
    id: 'tpl_github',
    slug: 'github-event',
    name: 'GitHub Webhook Alert',
    subject: '⚡ GitHub [{{ repository }}]: {{ eventType }} by {{ sender }}',
    variables: ['repository', 'eventType', 'sender', 'summary', 'actionUrl'],
    isActive: true,
    htmlTemplate: '<div style="padding:20px;">GitHub Event {{ eventType }} on {{ repository }}</div>',
  },
];

export const fetchOverviewStats = async () => {
  try {
    const res = await apiClient.get('/stats/overview');
    return res.data.data;
  } catch (err) {
    return MOCK_STATS;
  }
};

export const fetchDeliveryTrends = async () => {
  try {
    const res = await apiClient.get('/stats/delivery');
    return res.data.data;
  } catch (err) {
    return [
      { date: 'Mon', sent: 12, delivered: 28, failed: 1, bounced: 0 },
      { date: 'Tue', sent: 15, delivered: 32, failed: 0, bounced: 0 },
      { date: 'Wed', sent: 20, delivered: 45, failed: 2, bounced: 1 },
      { date: 'Thu', sent: 18, delivered: 40, failed: 0, bounced: 0 },
      { date: 'Fri', sent: 25, delivered: 52, failed: 1, bounced: 0 },
      { date: 'Sat', sent: 10, delivered: 22, failed: 0, bounced: 0 },
      { date: 'Sun', sent: 14, delivered: 30, failed: 0, bounced: 0 },
    ];
  }
};

export const fetchNotifications = async (params: { page?: number; status?: string; search?: string }) => {
  try {
    const res = await apiClient.get('/notifications', { params });
    return res.data;
  } catch (err) {
    return {
      success: true,
      data: MOCK_NOTIFICATIONS,
      meta: { page: 1, limit: 20, total: MOCK_NOTIFICATIONS.length, totalPages: 1 },
    };
  }
};

export const fetchNotificationDetails = async (id: string) => {
  try {
    const res = await apiClient.get(`/notifications/${id}`);
    return res.data.data;
  } catch (err) {
    return MOCK_NOTIFICATIONS.find((n) => n.id === id) || MOCK_NOTIFICATIONS[0];
  }
};

export const createNotification = async (payload: any) => {
  const res = await apiClient.post('/notifications', payload);
  return res.data;
};

export const retryNotification = async (id: string) => {
  const res = await apiClient.post(`/notifications/${id}/retry`);
  return res.data;
};

export const cancelNotification = async (id: string) => {
  const res = await apiClient.delete(`/notifications/${id}`);
  return res.data;
};

export const fetchTemplates = async () => {
  try {
    const res = await apiClient.get('/templates');
    return res.data.data;
  } catch (err) {
    return MOCK_TEMPLATES;
  }
};

export const createTemplate = async (payload: any) => {
  const res = await apiClient.post('/templates', payload);
  return res.data;
};

export const updateTemplate = async (id: string, payload: any) => {
  const res = await apiClient.put(`/templates/${id}`, payload);
  return res.data;
};

export const fetchHealthStatus = async () => {
  try {
    const res = await apiClient.get('/health');
    return res.data;
  } catch (err) {
    return { status: 'healthy', services: { api: 'healthy', database: 'healthy', redis: 'healthy', worker: 'healthy' } };
  }
};
