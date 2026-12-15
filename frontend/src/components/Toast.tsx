import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { ToastMessage } from '../hooks/useToast';

interface ToastProps {
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onClose }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => {
        const styles = {
          info: 'border-gray-200 bg-white text-gray-800',
          success: 'border-green-200 bg-green-50 text-green-900',
          warning: 'border-amber-200 bg-amber-50 text-amber-900',
          error: 'border-red-200 bg-red-50 text-red-900',
        }[t.type];

        const Icon = {
          info: Info,
          success: CheckCircle,
          warning: AlertTriangle,
          error: AlertCircle,
        }[t.type];

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg border shadow-sm text-sm ${styles}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.text}</span>
            </div>
            <button
              onClick={() => onClose(t.id)}
              className="text-gray-400 hover:text-gray-600 p-0.5"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
