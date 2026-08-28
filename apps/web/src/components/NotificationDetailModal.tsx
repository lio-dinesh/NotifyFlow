import React, { useEffect, useState } from 'react';
import { X, RefreshCw, Clock, Send, CheckCircle2, AlertCircle, Eye, Code, ArrowRight } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { fetchNotificationDetails, retryNotification } from '../services/api';

interface NotificationDetailModalProps {
  notificationId: string | null;
  onClose: () => void;
  onRefresh: () => void;
}

export const NotificationDetailModal: React.FC<NotificationDetailModalProps> = ({
  notificationId,
  onClose,
  onRefresh,
}) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [viewTab, setViewTab] = useState<'timeline' | 'preview' | 'json'>('timeline');

  useEffect(() => {
    if (notificationId) {
      setLoading(true);
      fetchNotificationDetails(notificationId)
        .then((res) => setData(res))
        .finally(() => setLoading(false));
    }
  }, [notificationId]);

  if (!notificationId) return null;

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await retryNotification(notificationId);
      const updated = await fetchNotificationDetails(notificationId);
      setData(updated);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to trigger retry');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-slate-100 font-mono">{notificationId}</h2>
            {data && <StatusBadge status={data.status} />}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-8 text-slate-500 gap-2 font-mono">
            <RefreshCw className="w-5 h-5 animate-spin text-indigo-400" />
            Loading Notification Timeline...
          </div>
        ) : !data ? (
          <div className="flex-1 p-6 text-slate-400">Notification details unavailable.</div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Action Bar */}
            <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div>
                <p className="text-xs text-slate-400">Attempts</p>
                <p className="text-sm font-semibold font-mono text-slate-200">
                  {data.attemptCount} / {data.maxAttempts} Max
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Provider Message ID</p>
                <p className="text-sm font-mono text-indigo-400">{data.providerMessageId || 'Pending Queue'}</p>
              </div>

              {(data.status === 'FAILED' || data.status === 'BOUNCED') && (
                <button
                  onClick={handleRetry}
                  disabled={retrying}
                  className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-md disabled:opacity-50 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
                  {retrying ? 'Queueing...' : 'Retry Delivery'}
                </button>
              )}
            </div>

            {/* General Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 bg-slate-950/50 rounded-lg border border-slate-800/80">
                <p className="text-xs text-slate-400 mb-1">Recipient</p>
                <p className="text-sm font-semibold text-slate-200 font-mono break-all">{data.recipient}</p>
              </div>
              <div className="p-3.5 bg-slate-950/50 rounded-lg border border-slate-800/80">
                <p className="text-xs text-slate-400 mb-1">Template</p>
                <p className="text-sm font-semibold text-slate-200 font-mono">{data.template?.slug || data.templateId || 'Custom Subject/HTML'}</p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-950/50 rounded-lg border border-slate-800/80">
              <p className="text-xs text-slate-400 mb-1">Subject</p>
              <p className="text-sm font-semibold text-slate-100">{data.subject}</p>
            </div>

            {/* Error banner if present */}
            {data.errorMessage && (
              <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800/80 text-rose-300 text-xs space-y-1">
                <div className="flex items-center gap-2 font-semibold text-rose-200">
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                  <span>Error: [{data.errorCode || 'DELIVERY_ERROR'}]</span>
                </div>
                <p className="font-mono text-rose-300/90 leading-relaxed">{data.errorMessage}</p>
              </div>
            )}

            {/* Tabs for Timeline / Rendered Preview / JSON Payload */}
            <div>
              <div className="flex border-b border-slate-800 gap-4 mb-4">
                <button
                  onClick={() => setViewTab('timeline')}
                  className={`pb-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                    viewTab === 'timeline'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Delivery Timeline & Attempts
                </button>
                <button
                  onClick={() => setViewTab('preview')}
                  className={`pb-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                    viewTab === 'preview'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  HTML Preview
                </button>
                <button
                  onClick={() => setViewTab('json')}
                  className={`pb-2 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                    viewTab === 'json'
                      ? 'border-indigo-500 text-indigo-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  Raw JSON Metadata
                </button>
              </div>

              {viewTab === 'timeline' && (
                <div className="space-y-4">
                  {/* Delivery Attempts Table */}
                  {data.attempts && data.attempts.length > 0 ? (
                    <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-900 text-slate-400 font-mono border-b border-slate-800">
                          <tr>
                            <th className="p-3">Attempt #</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Latency</th>
                            <th className="p-3">Timestamp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                          {data.attempts.map((att: any) => (
                            <tr key={att.id}>
                              <td className="p-3 font-semibold">#{att.attemptNumber}</td>
                              <td className="p-3">
                                <StatusBadge status={att.status} />
                              </td>
                              <td className="p-3 text-slate-400">{att.responseTimeMs ? `${att.responseTimeMs}ms` : 'N/A'}</td>
                              <td className="p-3 text-slate-400">{new Date(att.createdAt).toLocaleTimeString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 text-center">
                      No delivery attempts logged yet.
                    </div>
                  )}
                </div>
              )}

              {viewTab === 'preview' && (
                <div className="p-4 rounded-xl bg-white text-slate-900 border border-slate-700 min-h-[250px] overflow-auto">
                  <div dangerouslySetInnerHTML={{ __html: data.bodyHtml || `<p>${data.bodyText || 'No email content.'}</p>` }} />
                </div>
              )}

              {viewTab === 'json' && (
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-indigo-300 overflow-x-auto">
                  {JSON.stringify(data, null, 2)}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
