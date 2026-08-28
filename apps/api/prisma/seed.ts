import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting NotifyFlow Database Seeding...');

  // 1. Create Default Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@notifyflow.io';
  const rawPassword = process.env.ADMIN_PASSWORD || 'AdminSecurePass123!';
  const passwordHash = await bcrypt.hash(rawPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      name: 'NotifyFlow Admin',
      passwordHash,
      role: 'admin',
    },
  });
  console.log(`✅ Admin User created/updated: ${admin.email}`);

  // 2. Create Master API Key
  const masterKey = 'nf_live_master_api_key_8f93a12b4c5e';
  await prisma.apiKey.upsert({
    where: { key: masterKey },
    update: {},
    create: {
      key: masterKey,
      name: 'Default Development API Key',
      userId: admin.id,
      scopes: ['notifications:write', 'notifications:read', 'admin'],
    },
  });
  console.log(`✅ Master API Key initialized: ${masterKey.substring(0, 12)}...`);

  // 3. Create Default Email Templates
  const defaultTemplates = [
    {
      slug: 'welcome-email',
      name: 'Welcome Email',
      subject: 'Welcome to {{ companyName }}, {{ name }}!',
      variables: ['name', 'companyName', 'loginUrl'],
      htmlTemplate: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 8px; background-color: #0f172a; color: #f8fafc;">
          <div style="text-align: center; margin-bottom: 24px;">
            <h1 style="color: #6366f1; margin-bottom: 8px;">NotifyFlow</h1>
            <p style="color: #94a3b8; font-size: 14px;">Asynchronous Notification Platform</p>
          </div>
          <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; border: 1px solid #334155;">
            <h2 style="color: #f8fafc; margin-top: 0;">Welcome aboard, {{ name }}! 🎉</h2>
            <p style="color: #cbd5e1; line-height: 1.6;">Thank you for joining <strong>{{ companyName }}</strong>. We are thrilled to have you with us.</p>
            <p style="color: #cbd5e1; line-height: 1.6;">Get started by logging into your dashboard below:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{ loginUrl }}" style="background: linear-gradient(135deg, #6366f1, #4f46e5); color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">Access Your Account</a>
            </div>
            <p style="color: #94a3b8; font-size: 13px; margin-bottom: 0;">If you did not request this, please ignore this email.</p>
          </div>
        </div>
      `,
      textTemplate: `Welcome to {{ companyName }}, {{ name }}!\n\nAccess your account at {{ loginUrl }}`,
    },
    {
      slug: 'contact-notification',
      name: 'Contact Form Inquiry',
      subject: 'New Inquiry from {{ senderName }} - {{ subject }}',
      variables: ['senderName', 'senderEmail', 'subject', 'message'],
      htmlTemplate: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #f8fafc;">
          <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; border: 1px solid #334155;">
            <h2 style="color: #38bdf8; margin-top: 0;">New Contact Form Message</h2>
            <p style="color: #94a3b8;"><strong>From:</strong> {{ senderName }} ({{ senderEmail }})</p>
            <p style="color: #94a3b8;"><strong>Subject:</strong> {{ subject }}</p>
            <hr style="border-color: #334155; margin: 16px 0;" />
            <p style="color: #cbd5e1; line-height: 1.6; white-space: pre-wrap;">{{ message }}</p>
          </div>
        </div>
      `,
      textTemplate: `New Inquiry from {{ senderName }} ({{ senderEmail }})\nSubject: {{ subject }}\n\nMessage:\n{{ message }}`,
    },
    {
      slug: 'password-reset',
      name: 'Password Reset Request',
      subject: 'Reset Your Password - {{ appName }}',
      variables: ['name', 'appName', 'resetUrl', 'expiryMinutes'],
      htmlTemplate: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #f8fafc;">
          <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; border: 1px solid #334155;">
            <h2 style="color: #f43f5e; margin-top: 0;">Password Reset Request</h2>
            <p style="color: #cbd5e1;">Hi {{ name }},</p>
            <p style="color: #cbd5e1;">We received a request to reset your password for <strong>{{ appName }}</strong>. Click the button below to set a new password. This link will expire in {{ expiryMinutes }} minutes.</p>
            <div style="text-align: center; margin: 28px 0;">
              <a href="{{ resetUrl }}" style="background-color: #e11d48; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; display: inline-block;">Reset Password</a>
            </div>
            <p style="color: #64748b; font-size: 12px;">If you didn't request a password reset, you can safely ignore this email.</p>
          </div>
        </div>
      `,
      textTemplate: `Hi {{ name }},\nReset your password for {{ appName }} here: {{ resetUrl }}\nThis link expires in {{ expiryMinutes }} minutes.`,
    },
    {
      slug: 'github-event',
      name: 'GitHub Webhook Event Alert',
      subject: '⚡ GitHub [{{ repository }}]: {{ eventType }} by {{ sender }}',
      variables: ['repository', 'eventType', 'sender', 'summary', 'actionUrl'],
      htmlTemplate: `
        <div style="font-family: monospace, sans-serif; max-width: 650px; margin: 0 auto; padding: 20px; background-color: #0d1117; color: #c9d1d9;">
          <div style="background-color: #161b22; padding: 20px; border-radius: 8px; border: 1px solid #30363d;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
              <span style="background-color: #238636; color: #ffffff; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: bold;">{{ eventType }}</span>
              <strong style="color: #58a6ff; font-size: 16px;">{{ repository }}</strong>
            </div>
            <p style="color: #8b949e; margin-top: 4px;">Triggered by <strong>@{{ sender }}</strong></p>
            <div style="background-color: #0d1117; padding: 14px; border-radius: 6px; border: 1px solid #21262d; margin: 16px 0;">
              <p style="color: #e6edf3; margin: 0; white-space: pre-wrap; font-size: 13px;">{{ summary }}</p>
            </div>
            <a href="{{ actionUrl }}" style="color: #58a6ff; font-size: 14px; text-decoration: none;">View Event on GitHub &rarr;</a>
          </div>
        </div>
      `,
      textTemplate: `GitHub [{{ repository }}] - {{ eventType }} by @{{ sender }}\n\nSummary:\n{{ summary }}\n\nView: {{ actionUrl }}`,
    },
    {
      slug: 'system-alert',
      name: 'Generic System Alert',
      subject: '[System Alert] {{ alertTitle }}',
      variables: ['alertTitle', 'severity', 'message', 'timestamp'],
      htmlTemplate: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0f172a; color: #f8fafc;">
          <div style="background-color: #1e293b; padding: 24px; border-radius: 8px; border: 1px solid #334155;">
            <span style="background-color: #fbbf24; color: #000000; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; text-transform: uppercase;">{{ severity }}</span>
            <h2 style="color: #f8fafc; margin-top: 12px;">{{ alertTitle }}</h2>
            <p style="color: #94a3b8; font-size: 13px;">Time: {{ timestamp }}</p>
            <hr style="border-color: #334155; margin: 16px 0;" />
            <p style="color: #cbd5e1; line-height: 1.6;">{{ message }}</p>
          </div>
        </div>
      `,
      textTemplate: `System Alert ({{ severity }}): {{ alertTitle }}\nTime: {{ timestamp }}\n\n{{ message }}`,
    },
  ];

  for (const template of defaultTemplates) {
    await prisma.emailTemplate.upsert({
      where: { slug: template.slug },
      update: {
        name: template.name,
        subject: template.subject,
        htmlTemplate: template.htmlTemplate,
        textTemplate: template.textTemplate,
        variables: template.variables,
      },
      create: template,
    });
    console.log(`✅ Email Template seeded: [${template.slug}] ${template.name}`);
  }

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
