import React from 'react';
import { Clock, RefreshCw, Send, CheckCircle2, AlertTriangle, XCircle, ShieldAlert, Ban } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const normalized = (status || '').toUpperCase();

  let config = {
    bg: 'bg-slate-800/80 text-slate-300 border-slate-700',
    icon: Clock,
    label: normalized,
  };

  switch (normalized) {
    case 'QUEUED':
      config = {
        bg: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
        icon: Clock,
        label: 'Queued',
      };
      break;
    case 'PROCESSING':
      config = {
        bg: 'bg-blue-950/60 text-blue-300 border-blue-800/60 animate-pulse',
        icon: RefreshCw,
        label: 'Processing',
      };
      break;
    case 'SENT':
      config = {
        bg: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60',
        icon: Send,
        label: 'Sent',
      };
      break;
    case 'DELIVERED':
      config = {
        bg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
        icon: CheckCircle2,
        label: 'Delivered',
      };
      break;
    case 'FAILED':
      config = {
        bg: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
        icon: XCircle,
        label: 'Failed',
      };
      break;
    case 'BOUNCED':
      config = {
        bg: 'bg-orange-950/60 text-orange-300 border-orange-800/60',
        icon: AlertTriangle,
        label: 'Bounced',
      };
      break;
    case 'COMPLAINED':
      config = {
        bg: 'bg-purple-950/60 text-purple-300 border-purple-800/60',
        icon: ShieldAlert,
        label: 'Complained',
      };
      break;
    case 'CANCELLED':
      config = {
        bg: 'bg-slate-900 text-slate-400 border-slate-800',
        icon: Ban,
        label: 'Cancelled',
      };
      break;
  }

  const IconComponent = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${config.bg} ${className}`}
    >
      <IconComponent className={`w-3.5 h-3.5 ${normalized === 'PROCESSING' ? 'animate-spin' : ''}`} />
      <span>{config.label}</span>
    </span>
  );
};
