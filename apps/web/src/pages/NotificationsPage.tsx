import React, { useState } from 'react';
import { Search, RefreshCw, Filter, ArrowUpRight, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { retryNotification, cancelNotification } from '../services/api';

interface NotificationsPageProps {
  notifications: any[];
  total: number;
  page: number;
  totalPages: number;
  selectedStatus: string;
  onStatusFilterChange: (status: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectNotification: (id: string) => void;
  onRefresh: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  notifications,
  total,
  page,
  totalPages,
  selectedStatus,
  onStatusFilterChange,
  searchQuery,
  onSearchChange,
  onSelectNotification,
  onRefresh,
}) => {
  const [actingId, setActingId] = useState<string | null>(null);

  const handleRetry = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActingId(id);
    try {
      await retryNotification(id);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to retry notification');
    } finally {
      setActingId(null);
    }
  };

  const handleCancel = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActingId(id);
    try {
      await cancelNotification(id);
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to cancel notification');
    } finally {
      setActingId(null);
    }
  };

  const statusFilters = ['ALL', 'QUEUED', 'PROCESSING', 'SENT', 'DELIVERED', 'FAILED', 'BOUNCED'];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Notification History & Queue Feed</h1>
          <p className="text-xs text-slate-400 mt-0.5">Real-time status tracking across Redis queues and Resend delivery webhooks</p>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="glass-panel p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by ID, recipient, or subject..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>

        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {statusFilters.map((st) => (
            <button
              key={st}
              onClick={() => onStatusFilterChange(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all shrink-0 ${
                selectedStatus === st
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications Data Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="p-3.5">Notification ID</th>
                <th className="p-3.5">Recipient</th>
                <th className="p-3.5">Subject</th>
                <th className="p-3.5">Template</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Attempts</th>
                <th className="p-3.5">Created</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <tr
                    key={n.id}
                    onClick={() => onSelectNotification(n.id)}
                    className="hover:bg-slate-900/60 transition-colors cursor-pointer"
                  >
                    <td className="p-3.5 text-indigo-400 font-semibold">{n.id}</td>
                    <td className="p-3.5 text-slate-200 font-semibold max-w-[180px] truncate">{n.recipient}</td>
                    <td className="p-3.5 text-slate-300 max-w-[220px] truncate">{n.subject}</td>
                    <td className="p-3.5 text-slate-400">{n.template?.slug || n.templateId || 'Custom'}</td>
                    <td className="p-3.5">
                      <StatusBadge status={n.status} />
                    </td>
                    <td className="p-3.5 text-slate-400">
                      {n.attemptCount} / {n.maxAttempts}
                    </td>
                    <td className="p-3.5 text-slate-400">{new Date(n.createdAt).toLocaleTimeString()}</td>
                    <td className="p-3.5 text-right space-x-2">
                      {(n.status === 'FAILED' || n.status === 'BOUNCED') && (
                        <button
                          onClick={(e) => handleRetry(n.id, e)}
                          disabled={actingId === n.id}
                          className="px-2.5 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition-colors"
                        >
                          {actingId === n.id ? 'Queueing...' : 'Retry'}
                        </button>
                      )}
                      {n.status === 'QUEUED' && (
                        <button
                          onClick={(e) => handleCancel(n.id, e)}
                          disabled={actingId === n.id}
                          className="px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 text-[11px] font-semibold transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        onClick={() => onSelectNotification(n.id)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500 font-mono">
                    No notification records found matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
