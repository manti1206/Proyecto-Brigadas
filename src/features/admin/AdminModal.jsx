import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

const TITLES = {
  areas: 'Área',
  sectores: 'Sector / Punto de Control',
  controladores: 'Controlador de Campo',
  plantas: 'Planta',
};

export default function AdminModal({ modal, onClose, db, saving, onSave }) {
  const [form, setForm] = useState(modal.data || {});
  const updateField = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const isEdit = modal.mode === 'edit';

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(modal.type, form, isEdit ? modal.id : null);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-slate-800 text-lg">{isEdit ? 'Editar' : 'Nuevo'} {TITLES[modal.type]}</h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Nombre</label>
            <input
              required
              value={form.nombre || ''}
              onChange={e => updateField('nombre', e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              placeholder={
                modal.type === 'areas'
                  ? 'Ej: EL MANTECO'
                  : modal.type === 'sectores'
                    ? 'Ej: GUARICHE'
                    : 'Ej: JUAN PÉREZ'
              }
            />
          </div>

          {modal.type === 'sectores' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                Código <span className="font-normal text-slate-400">(opcional)</span>
              </label>
              <input
                value={form.codigo || ''}
                onChange={e => updateField('codigo', e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="Ej: SEC-011"
              />
            </div>
          )}

          {modal.type === 'controladores' && (
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Cédula</label>
              <input
                required
                value={form.cedula || ''}
                onChange={e => updateField('cedula', e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="Ej: 12345678"
              />
            </div>
          )}

          {(modal.type === 'sectores' || modal.type === 'controladores') && (
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Área</label>
              <select
                required
                value={form.area_id || ''}
                onChange={e => updateField('area_id', parseInt(e.target.value, 10))}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
              >
                <option value="">Seleccione un área...</option>
                {db.areas.map(a => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>
          )}

          {modal.type === 'plantas' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">RIF</label>
                <input
                  required
                  value={form.rif || ''}
                  onChange={e => updateField('rif', e.target.value.toUpperCase())}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="Ej: J-12345678-0"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Nombre Responsable</label>
                <input
                  required
                  value={form.responsable_nombre || ''}
                  onChange={e => updateField('responsable_nombre', e.target.value.toUpperCase())}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="Ej: PEDRO PÉREZ"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Cédula Responsable</label>
                <input
                  required
                  value={form.responsable_cedula || ''}
                  onChange={e => updateField('responsable_cedula', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="Ej: 12345678"
                />
              </div>
            </>
          )}

          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold text-sm hover:bg-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg font-semibold text-sm hover:bg-amber-600 transition disabled:opacity-50"
            >
              <Save size={15} />{saving ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
