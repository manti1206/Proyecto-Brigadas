import React from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function CrudTable({ title, icon, data, columns, onAdd, onEdit, onDelete, addLabel }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">{icon}{title}</h3>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg font-semibold text-sm hover:bg-amber-600 transition"
        >
          <Plus size={15} />{addLabel}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              {columns.map(c => (
                <th key={c.key} className="px-5 py-3 font-semibold">{c.label}</th>
              ))}
              <th className="px-5 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-slate-400 italic">
                  Sin registros
                </td>
              </tr>
            )}
            {data.map(row => (
              <tr key={row.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                {columns.map(c => (
                  <td key={c.key} className="px-5 py-3 font-medium text-slate-700">{row[c.key] ?? '—'}</td>
                ))}
                <td className="px-5 py-3">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => onEdit(row)} className="p-1.5 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition">
                      <Edit size={14} />
                    </button>
                    <button onClick={() => onDelete(row)} className="p-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
