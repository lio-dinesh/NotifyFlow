/**
  * NotifyFlow - Shared Type Definitions
  */

export enum NotificationStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  BOUNCED = 'BOUNCED',
  FAILED = 'FAILED',
  COMPLAINED = 'COMPLAINED',
  CANCELLED = 'CANCELLED',
}

export interface NotificationItem {
  id: string;
  recipient: string;
  subject: string;
  bodyHtml?: string | null;
  bodyText?: string | null;
  templateId?: string | null;
  templateVariables?: Record<string, any> | null;
  status: NotificationStatus;
  providerMessageId?: string | null;
  attemptCount: number;
  maxAttempts: number;
  errorCode?: string | null;
  errorMessage?: string | null;
  metadata?: Record<string, any> | null;
  queuedAt: string;
  processingAt?: string | null;
  sentAt?: string | null;
  deliveredAt?: string | null;
  failedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  attempts?: DeliveryAttemptItem[];
}

export interface DeliveryAttemptItem {
  id: string;
  notificationId: string;
  attemptNumber: number;
  status: NotificationStatus;
  response?: Record<string, any> | null;
  error?: string | null;
  responseTimeMs?: number | null;
  createdAt: string;
}

export interface EmailTemplateItem {
  id: string;
  slug: string;
  name: string;
  subject: string;
  htmlTemplate: string;
  textTemplate?: string | null;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNotificationDTO {
  recipient: string;
  subject?: string;
  bodyHtml?: string;
  bodyText?: string;
  templateId?: string;
  variables?: Record<string, any>;
  metadata?: Record<string, any>;
  scheduledAt?: string;
}

export interface CreateTemplateDTO {
  slug: string;
  name: string;
  subject: string;
  htmlTemplate: string;
  textTemplate?: string;
  variables?: string[];
  isActive?: boolean;
}

export interface UpdateTemplateDTO {
  name?: string;
  subject?: string;
  htmlTemplate?: string;
  textTemplate?: string;
  variables?: string[];
  isActive?: boolean;
}

export interface StatsOverview {
  totalNotifications: number;
  queued: number;
  processing: number;
  sent: number;
  delivered: number;
  failed: number;
  bounced: number;
  complained: number;
  deliveryRate: number;
  failureRate: number;
  queueDepth: number;
  workerCount: number;
  workerStatus: 'healthy' | 'degraded' | 'offline';
}

export interface DailyDeliveryStat {
  date: string;
  sent: number;
  delivered: number;
  failed: number;
  bounced: number;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  services: {
    api: 'healthy' | 'unhealthy';
    database: 'healthy' | 'unhealthy';
    redis: 'healthy' | 'unhealthy';
    worker: 'healthy' | 'unhealthy';
  };
  metrics?: {
    memoryUsage: number;
    uptimeSeconds: number;
    activeQueueJobs: number;
  };
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
