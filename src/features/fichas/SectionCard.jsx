import React from 'react';

const COLORS = {
  emerald: 'border-emerald-200 bg-emerald-50/50',
  red: 'border-red-200 bg-red-50/30',
  indigo: 'border-indigo-200 bg-indigo-50/30',
  amber: 'border-amber-200 bg-amber-50/30',
  teal: 'border-teal-200 bg-teal-50/30',
  slate: 'border-slate-200 bg-slate-50/50',
};

const ICON_COLORS = {
  emerald: 'bg-emerald-100 text-emerald-600',
  red: 'bg-red-100 text-red-600',
  indigo: 'bg-indigo-100 text-indigo-600',
  amber: 'bg-amber-100 text-amber-600',
  teal: 'bg-teal-100 text-teal-600',
  slate: 'bg-slate-100 text-slate-600',
};

export default function SectionCard({ icon, title, color = 'slate', children }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border ${COLORS[color] || COLORS.slate} overflow-hidden`}>
      <div className="px-5 py-3 border-b border-inherit flex items-center gap-2 bg-white">
        <span className={`p-1.5 rounded-lg ${ICON_COLORS[color] || ICON_COLORS.slate}`}>{icon}</span>
        <h4 className="font-black text-slate-700 text-sm">{title}</h4>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
