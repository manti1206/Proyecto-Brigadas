import React from 'react';
import { AlertOctagon, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-xl border animate-in slide-in-from-top-2 fade-in ${
        toast.type === 'error'
          ? 'bg-red-50 border-red-200 text-red-800'
          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}
    >
      {toast.type === 'error' ? (
        <AlertOctagon size={20} className="text-red-500" />
      ) : (
        <CheckCircle2 size={20} className="text-emerald-500" />
      )}
      <span className="font-bold text-sm">{toast.message}</span>
      <button onClick={onClose} className="ml-2 hover:bg-black/5 rounded-full p-1 transition">
        <X size={14} />
      </button>
    </div>
  );
}
