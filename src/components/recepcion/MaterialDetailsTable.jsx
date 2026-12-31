import React from 'react';
import { Plus, X } from 'lucide-react';

import { createEmptyMaterialDetail } from '../../utils/formatters.js';

const ACCENT_CLASSES = {
  amber: {
    button: 'bg-indigo-600 hover:bg-indigo-700',
    brutoText: 'text-amber-700',
    totalText: 'text-amber-600',
  },
  emerald: {
    button: 'bg-emerald-600 hover:bg-emerald-700',
    brutoText: 'text-emerald-700',
    totalText: 'text-emerald-600',
  },
};

export default function MaterialDetailsTable({ detalles, totalGramos, onChange, accent = 'amber' }) {
  const styles = ACCENT_CLASSES[accent] || ACCENT_CLASSES.amber;

  const updateRow = (idx, field, value) => {
    const nextDetalles = [...detalles];
    nextDetalles[idx] = { ...nextDetalles[idx], [field]: value };
    const total =
      field === 'bruto'
        ? nextDetalles.reduce((sum, d) => sum + (parseFloat(d.bruto) || 0), 0).toFixed(2)
        : totalGramos;
    onChange(nextDetalles, total);
  };

  const addRow = () => {
    onChange([...detalles, createEmptyMaterialDetail()], totalGramos);
  };

  const removeRow = (idx) => {
    const nextDetalles = detalles.filter((_, i) => i !== idx);
    const total = nextDetalles.reduce((sum, d) => sum + (parseFloat(d.bruto) || 0), 0).toFixed(2);
    onChange(nextDetalles, total);
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-hidden">
      <div className="flex justify-between items-center mb-3">
        <label className="text-xs font-black text-slate-700 uppercase">Detalle del Material</label>
        <button
          type="button"
          onClick={addRow}
          className={`flex items-center gap-1 text-[10px] text-white px-2 py-1 rounded-lg transition font-bold ${styles.button}`}
        >
          <Plus size={12} /> AGREGAR FILA
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="text-[10px] text-slate-500 uppercase font-black">
            <tr className="border-b border-slate-200">
              <th className="pb-2 w-16">Pzas</th>
              <th className="pb-2">P. Bruto (g)</th>
              <th className="pb-2">Ley</th>
              <th className="pb-2">P. Fino (g)</th>
              <th className="pb-2">Concepto</th>
              <th className="pb-2 w-8"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {detalles.map((det, idx) => (
              <tr key={det.id} className="group">
                <td className="py-2 pr-1">
                  <input
                    type="text"
                    className="w-full text-xs p-1 border rounded bg-white"
                    value={det.piezas}
                    onChange={e => updateRow(idx, 'piezas', e.target.value)}
                  />
                </td>
                <td className="py-2 pr-1">
                  <input
                    type="number"
                    step="0.01"
                    className={`w-full text-xs p-1 border rounded bg-white font-bold ${styles.brutoText}`}
                    placeholder="0.00"
                    value={det.bruto}
                    onChange={e => updateRow(idx, 'bruto', e.target.value)}
                  />
                </td>
                <td className="py-2 pr-1">
                  <input
                    type="text"
                    className="w-full text-xs p-1 border rounded bg-white"
                    placeholder="Ej: 22k"
                    value={det.ley}
                    onChange={e => updateRow(idx, 'ley', e.target.value)}
                  />
                </td>
                <td className="py-2 pr-1">
                  <input
                    type="number"
                    step="0.01"
                    className="w-full text-xs p-1 border rounded bg-white"
                    placeholder="0.00"
                    value={det.fino}
                    onChange={e => updateRow(idx, 'fino', e.target.value)}
                  />
                </td>
                <td className="py-2 pr-1">
                  <input
                    type="text"
                    className="w-full text-xs p-1 border rounded bg-white uppercase"
                    placeholder="Oro..."
                    value={det.concepto}
                    onChange={e => updateRow(idx, 'concepto', e.target.value)}
                  />
                </td>
                <td className="py-2 text-right">
                  {detalles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="text-slate-300 hover:text-red-500 transition"
                    >
                      <X size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex justify-between items-center pt-3 border-t border-slate-200">
        <span className="text-[10px] font-bold text-slate-500">PESO TOTAL BRUTO:</span>
        <span className={`text-sm font-black ${styles.totalText}`}>{totalGramos || '0.00'} g</span>
      </div>
    </div>
  );
}
