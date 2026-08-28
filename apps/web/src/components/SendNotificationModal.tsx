import React, { useState } from 'react';
import { X, Send, Sparkles, AlertCircle } from 'lucide-react';
import { createNotification } from '../services/api';

interface SendNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  templates: any[];
}

export const SendNotificationModal: React.FC<SendNotificationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  templates,
}) => {
  const [recipient, setRecipient] = useState('demo.recipient@notifyflow.io');
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState('welcome-email');
  const [customSubject, setCustomSubject] = useState('');
  const [customHtml, setCustomHtml] = useState('<h2>Test Email</h2><p>Sent via NotifyFlow UI Playground!</p>');
  const [variables, setVariables] = useState<Record<string, string>>({
    name: 'Alex Johnson',
    companyName: 'NotifyFlow Platform',
    loginUrl: 'https://notifyflow.io/login',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTemplateChange = (slug: string) => {
    setSelectedTemplateSlug(slug);
    setError(null);

    const tmpl = templates.find((t) => t.slug === slug);
    if (tmpl && tmpl.variables) {
      const newVars: Record<string, string> = {};
      tmpl.variables.forEach((v: string) => {
        if (v === 'name') newVars[v] = 'Alex Johnson';
        else if (v === 'companyName') newVars[v] = 'NotifyFlow';
        else if (v === 'loginUrl') newVars[v] = 'https://notifyflow.io/login';
        else if (v === 'repository') newVars[v] = 'notifyflow/core';
        else if (v === 'eventType') newVars[v] = 'PUSH';
        else if (v === 'sender') newVars[v] = 'octocat';
        else if (v === 'summary') newVars[v] = 'Pushed 2 commits to main branch';
        else if (v === 'actionUrl') newVars[v] = 'https://github.com/notifyflow/core';
        else newVars[v] = `Sample ${v}`;
      });
      setVariables(newVars);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload: any = { recipient };

      if (selectedTemplateSlug !== 'custom') {
        payload.templateId = selectedTemplateSlug;
        payload.variables = variables;
      } else {
        payload.subject = customSubject;
        payload.bodyHtml = customHtml;
      }

      await createNotification(payload);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Failed to dispatch email request');
    } finally {
      setLoading(false);
    }
  };

  const selectedTmplObj = templates.find((t) => t.slug === selectedTemplateSlug);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">Send Email Notification</h2>
              <p className="text-xs text-slate-400">Triggers REST API & background BullMQ email queue</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Recipient Email Address *</label>
            <input
              type="email"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
              placeholder="user@example.com"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Select Email Template</label>
            <select
              value={selectedTemplateSlug}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 font-mono"
            >
              {templates.map((t) => (
                <option key={t.slug} value={t.slug}>
                  [{t.slug}] {t.name}
                </option>
              ))}
              <option value="custom">[custom] Custom Raw HTML & Subject</option>
            </select>
          </div>

          {selectedTemplateSlug === 'custom' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject *</label>
                <input
                  type="text"
                  required
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                  placeholder="Notification Subject"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">HTML Content *</label>
                <textarea
                  rows={4}
                  required
                  value={customHtml}
                  onChange={(e) => setCustomHtml(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-indigo-300 font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
            </>
          ) : (
            selectedTmplObj?.variables &&
            selectedTmplObj.variables.length > 0 && (
              <div className="space-y-3 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                <p className="text-xs font-semibold text-indigo-400">Template Dynamic Variables:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedTmplObj.variables.map((varKey: string) => (
                    <div key={varKey}>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        &#123;&#123; {varKey} &#125;&#125;
                      </label>
                      <input
                        type="text"
                        value={variables[varKey] || ''}
                        onChange={(e) => setVariables({ ...variables, [varKey]: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 disabled:opacity-50 transition-all"
            >
              <Send className={`w-3.5 h-3.5 ${loading ? 'animate-bounce' : ''}`} />
              <span>{loading} {loading ? 'Queuing Email...' : 'Dispatch Notification'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
