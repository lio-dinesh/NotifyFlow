import React from 'react';
import { LayoutDashboard, Inbox, FileCode2, Webhook, Code2, ShieldAlert } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  queuedCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, queuedCount }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'notifications', label: 'Notifications', icon: Inbox, badge: queuedCount > 0 ? queuedCount : null },
    { id: 'templates', label: 'Email Templates', icon: FileCode2 },
    { id: 'github', label: 'GitHub Webhooks', icon: Webhook },
    { id: 'apidocs', label: 'API Docs & Keys', icon: Code2 },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-slate-950 p-4 shrink-0 hidden md:block">
      <div className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== null && (
                <span className="px-2 py-0.5 text-[11px] font-semibold font-mono rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-800/80 px-3">
        <div className="rounded-xl p-3.5 bg-gradient-to-b from-slate-900 to-slate-900/40 border border-slate-800/80">
          <div className="flex items-center gap-2 mb-1.5">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-200">Resend & BullMQ</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Asynchronous background workers processing emails with exponential backoff & webhook tracking.
          </p>
        </div>
      </div>
    </aside>
  );
};
