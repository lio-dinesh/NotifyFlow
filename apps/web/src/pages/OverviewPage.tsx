import React from 'react';
import { Send, CheckCircle2, AlertTriangle, Clock, Layers, TrendingUp, Cpu, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { StatusBadge } from '../components/StatusBadge';

interface OverviewPageProps {
  stats: any;
  deliveryTrends: any[];
  recentNotifications: any[];
  onSelectNotification: (id: string) => void;
  onOpenSendModal: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  stats,
  deliveryTrends,
  recentNotifications,
  onSelectNotification,
  onOpenSendModal,
}) => {
  const metricCards = [
    {
      title: 'Total Dispatched',
      value: stats?.totalNotifications ?? 0,
      icon: Send,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10 border-indigo-500/20',
      subText: `${stats?.sent ?? 0} sent to queue`,
    },
    {
      title: 'Delivered',
      value: stats?.delivered ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
      subText: `${stats?.deliveryRate ?? 98}% delivery rate`,
    },
    {
      title: 'Failed / Bounced',
      value: (stats?.failed ?? 0) + (stats?.bounced ?? 0),
      icon: AlertTriangle,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/20',
      subText: `${stats?.failureRate ?? 0}% failure rate`,
    },
    {
      title: 'Queue Depth',
      value: stats?.queueDepth ?? 0,
      icon: Layers,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
      subText: `${stats?.workerCount ?? 5} active BullMQ workers`,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="glass-panel p-6 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span>Notification Platform Dashboard</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
                System Healthy
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Monitors REST API requests, BullMQ background worker concurrency, Resend delivery status lifecycle, and webhooks in real-time.
            </p>
          </div>
          <button
            onClick={onOpenSendModal}
            className="flex items-center justify-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Dispatch Test Email</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-card">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.title}</span>
                <div className={`p-2 rounded-xl border ${card.bg}`}>
                  <Icon className={`w-4 h-4 ${card.color}`} />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-extrabold text-slate-100 font-mono tracking-tight">{card.value}</p>
                <p className="text-[11px] text-slate-500 mt-1 font-mono">{card.subText}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart & Queue Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Delivery Trend Chart */}
        <div className="lg:col-span-2 glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <span>7-Day Delivery Lifecycle Trends</span>
              </h2>
              <p className="text-xs text-slate-400">Delivered vs Failed email volume</p>
            </div>
            <span className="text-[11px] font-mono text-slate-500">Live Analytics</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={deliveryTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorDelivered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="delivered" stroke="#10b981" fillOpacity={1} fill="url(#colorDelivered)" name="Delivered" />
                <Area type="monotone" dataKey="sent" stroke="#6366f1" fillOpacity={1} fill="url(#colorSent)" name="Sent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Worker & Queue Status Side Widget */}
        <div className="glass-panel p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-200">BullMQ Worker Health</h2>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Worker Status</span>
              <span className="text-xs font-semibold font-mono text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                ACTIVE (5 Workers)
              </span>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Queue Engine</span>
              <span className="text-xs font-mono text-indigo-400">Redis + BullMQ</span>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Retry Strategy</span>
              <span className="text-xs font-mono text-slate-300">Exponential (3x)</span>
            </div>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span className="text-xs text-slate-400">Email Provider</span>
              <span className="text-xs font-mono text-slate-300">Resend API v3</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 leading-relaxed font-mono">
            💡 Resend webhooks update notification status asynchronously from <span className="text-indigo-400">SENT</span> to <span className="text-emerald-400">DELIVERED</span>.
          </div>
        </div>
      </div>

      {/* Recent Notifications Table */}
      <div className="glass-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">Recent Dispatched Notifications</h2>
          <span className="text-xs text-slate-400 font-mono">Showing latest activity</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">Recipient</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Status</th>
                <th className="p-3">Created</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {recentNotifications.length > 0 ? (
                recentNotifications.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="p-3 text-indigo-400 font-semibold">{item.id}</td>
                    <td className="p-3 text-slate-200 font-semibold">{item.recipient}</td>
                    <td className="p-3 text-slate-300 max-w-xs truncate">{item.subject}</td>
                    <td className="p-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="p-3 text-slate-400">{new Date(item.createdAt).toLocaleTimeString()}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => onSelectNotification(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    No notifications recorded yet. Click "Dispatch Test Email" above.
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
