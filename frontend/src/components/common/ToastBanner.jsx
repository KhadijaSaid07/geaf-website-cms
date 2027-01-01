import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastBanner({ type = 'info', message, onClose }) {
  if (!message) return null;

  const variants = {
    success: {
      box: 'border-emerald-200 bg-emerald-50 text-emerald-900',
      Icon: CheckCircle2,
    },
    error: {
      box: 'border-red-200 bg-red-50 text-red-900',
      Icon: AlertCircle,
    },
    info: {
      box: 'border-forest-200 bg-forest-50 text-forest-900',
      Icon: Info,
    },
  };

  const { box, Icon } = variants[type] || variants.info;

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${box}`} role="alert">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="flex-1">{message}</p>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss message" className="opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
