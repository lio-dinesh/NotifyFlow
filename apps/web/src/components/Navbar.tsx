import React, { useState } from 'react';
import { Send, Key, Check, RefreshCw, Activity, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onOpenSendModal: () => void;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  health: any;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSendModal,
  autoRefresh,
  onToggleAutoRefresh,
  health,
}) => {
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCopyKey = () => {
    navigator.clipboard.writeText('nf_live_master_api_key_8f93a12b4c5e');
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const isHealthy = health?.status === 'healthy';

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-6 py-3.5">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Send className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-100 tracking-tight">NotifyFlow</span>
              <span className="text-[10px] uppercase font-mono tracking-wider font-semibold px-2 py-0.5 rounded-full bg-indigo-950/80 text-indigo-400 border border-indigo-800/50">
                v1.0 Production
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Asynchronous Email Delivery Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Health Status Indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                  isHealthy ? 'bg-emerald-400' : 'bg-amber-400'
                } opacity-75`}
              ></span>
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isHealthy ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              ></span>
            </span>
            <span className="text-slate-300 font-mono">
              {isHealthy ? 'API Engine Online' : 'Degraded Mode'}
            </span>
          </div>

          {/* Auto Refresh Toggle */}
          <button
            onClick={onToggleAutoRefresh}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all ${
              autoRefresh
                ? 'bg-indigo-950/60 border-indigo-800/80 text-indigo-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle 5-second live data auto-refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{autoRefresh ? 'Live (5s)' : 'Paused'}</span>
          </button>

          {/* Copy API Key */}
          <button
            onClick={handleCopyKey}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
            title="Copy Master API Key for cURL / Postman testing"
          >
            {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Key className="w-3.5 h-3.5 text-slate-400" />}
            <span className="font-mono">{copiedKey ? 'Copied Key!' : 'API Key'}</span>
          </button>

          {/* Send Test Email CTA Button */}
          <button
            onClick={onOpenSendModal}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40 transition-all active:scale-[0.98]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Email</span>
          </button>
        </div>
      </div>
    </header>
  );
};
