import React, { useState } from 'react';
import { Webhook, Key, Check, Play, Shield, Terminal, ArrowRight } from 'lucide-react';
import { apiClient } from '../services/api';

interface GitHubIntegrationsPageProps {
  onRefreshNotifications: () => void;
}

export const GitHubIntegrationsPage: React.FC<GitHubIntegrationsPageProps> = ({ onRefreshNotifications }) => {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [testEventType, setTestEventType] = useState('push');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const webhookUrl = `${window.location.origin.replace(':5173', ':3001')}/api/webhooks/github`;
  const webhookSecret = 'ghsec_mock_github_secret_key_12345';

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(webhookSecret);
    setCopiedSecret(true);
    setTimeout(() => setCopiedSecret(false), 2000);
  };

  const handleTriggerTestWebhook = async () => {
    setTesting(true);
    setTestResult(null);

    let payload: any = {
      repository: { full_name: 'notifyflow/core', html_url: 'https://github.com/notifyflow/core' },
      sender: { login: 'developer-octocat' },
    };

    if (testEventType === 'push') {
      payload.ref = 'refs/heads/main';
      payload.commits = [{ message: 'feat: add BullMQ async retry system & Resend webhooks' }];
    } else if (testEventType === 'pull_request') {
      payload.action = 'opened';
      payload.pull_request = { number: 42, title: 'Add Resend email integration & OpenAPI docs' };
    } else if (testEventType === 'issues') {
      payload.action = 'opened';
      payload.issue = { number: 108, title: 'Add dark mode SaaS dashboard UI' };
    } else if (testEventType === 'release') {
      payload.release = { name: 'v1.0.0 Production Release' };
    }

    try {
      const res = await apiClient.post('/webhooks/github', payload, {
        headers: {
          'x-github-event': testEventType,
          'x-github-delivery': `gh_test_${Date.now()}`,
        },
      });
      setTestResult(res.data);
      onRefreshNotifications();
    } catch (err: any) {
      setTestResult({ success: false, error: err.response?.data || err.message });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <Webhook className="w-5 h-5 text-indigo-400" />
          <span>GitHub Webhook Event Integration</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Converts real GitHub events (Push, Pull Requests, Issues, Releases) into email notifications via BullMQ & Resend
        </p>
      </div>

      {/* Webhook Endpoint Config Card */}
      <div className="glass-panel p-6 space-y-4 border border-indigo-500/20">
        <h2 className="text-sm font-semibold text-slate-200">GitHub Webhook Setup Configuration</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Payload URL</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300"
              />
              <button
                onClick={handleCopyUrl}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 shrink-0"
              >
                {copiedUrl ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1">Secret Key (HMAC SHA-256)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookSecret}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-400"
              />
              <button
                onClick={handleCopySecret}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-slate-300 shrink-0"
              >
                {copiedSecret ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Webhook Simulator */}
      <div className="glass-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Play className="w-4 h-4 text-emerald-400" />
              <span>Simulate Live GitHub Webhook Event</span>
            </h2>
            <p className="text-xs text-slate-400">Post a test GitHub event to trigger the backend notification pipeline</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={testEventType}
            onChange={(e) => setTestEventType(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="push">Event: push (Commits)</option>
            <option value="pull_request">Event: pull_request (PR Opened)</option>
            <option value="issues">Event: issues (New Issue)</option>
            <option value="release">Event: release (Version Published)</option>
          </select>

          <button
            onClick={handleTriggerTestWebhook}
            disabled={testing}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
          >
            <Play className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            <span>{testing ? 'Dispatching Webhook...' : 'Fire GitHub Event'}</span>
          </button>
        </div>

        {testResult && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-emerald-400">Webhook Response Result:</p>
            <pre className="text-xs font-mono text-indigo-300 overflow-x-auto">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
