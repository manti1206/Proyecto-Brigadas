import React, { useState } from 'react';
import { AlertOctagon } from 'lucide-react';
import { apiPost } from '../../services/api.js';
import { formatDate } from '../../utils/formatters.js';

const TIPO_LABELS = {
  INSPECCION_SEGURIDAD: { label: 'Inspección de Seguridad', className: 'bg-red-600 text-white' },
  FICHA_CARACTERIZACION: { label: 'Ficha de Caracterización', className: 'bg-emerald-600 text-white' },
};

export default function InspeccionesView({ db, currentUser, refreshSlices, showToast }) {
  const [formData, setFormData] = useState({
    area_id: '',
    sector_id: '',
    tipo_registro: 'INSPECCION_SEGURIDAD',
    hallazgo: '',
  });

  const sectoresFiltrados = formData.area_id
    ? db.sectores.filter(s => s.area_id === parseInt(formData.area_id, 10))
    : db.sectores;

  const sortedInspecciones = [...db.bitacora_inspecciones].sort((a, b) => b.id - a.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.sector_id) {
      showToast('Debe seleccionar un sector', 'error');
      return;
    }

    try {
      const data = await apiPost('/inspecciones', {
        sector_id: parseInt(formData.sector_id, 10),
        hallazgos_observaciones: formData.hallazgo,
        usuario_inspector_id: currentUser.id,
        tipo_registro: formData.tipo_registro,
      });

      if (data.success) {
        await refreshSlices(['bitacora_inspecciones', 'log_auditoria']);
        setFormData({
          area_id: '',
          sector_id: '',
          tipo_registro: 'INSPECCION_SEGURIDAD',
          hallazgo: '',
        });
        showToast('Inspección guardada correctamente', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-red-200 h-fit">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <AlertOctagon className="text-red-500" /> Registrar Hallazgo
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Área</label>
            <select
              required
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.area_id}
              onChange={e => setFormData({ ...formData, area_id: e.target.value, sector_id: '' })}
            >
              <option value="">Seleccione Área...</option>
              {db.areas.map(a => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </div>
          <div className={!formData.area_id ? 'opacity-50 pointer-events-none' : ''}>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sector / Punto de Control</label>
            <select
              required
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.sector_id}
              onChange={e => setFormData({ ...formData, sector_id: e.target.value })}
            >
              <option value="">{formData.area_id ? 'Seleccione Sector...' : 'Primero elija Área'}</option>
              {sectoresFiltrados.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo de Registro</label>
            <select
              className="w-full border rounded p-2 text-sm bg-slate-50 font-bold"
              value={formData.tipo_registro}
              onChange={e => setFormData({ ...formData, tipo_registro: e.target.value })}
            >
              <option value="INSPECCION_SEGURIDAD">Inspección de Seguridad</option>
              <option value="FICHA_CARACTERIZACION">Ficha de Caracterización</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Descripción del Hallazgo</label>
            <textarea
              required
              rows="3"
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.hallazgo}
              onChange={e => setFormData({ ...formData, hallazgo: e.target.value })}
            />
          </div>
          <button type="submit" className="w-full bg-red-600 text-white font-bold py-3 rounded-lg hover:bg-red-700 transition">
            Guardar Reporte
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Bitácora de Inspecciones</h3>
        <div className="space-y-4">
          {sortedInspecciones.map(insp => {
            const tipoMeta = TIPO_LABELS[insp.tipo_registro] || {
              label: insp.tipo_registro || 'Registro',
              className: 'bg-slate-600 text-white',
            };
            return (
              <div key={insp.id} className="p-4 rounded-lg border-l-4 border-red-500 bg-white shadow-sm">
                <div className="flex flex-wrap gap-2 items-center mb-1">
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${tipoMeta.className}`}>
                    {tipoMeta.label}
                  </span>
                  <span className="text-xs text-slate-500">{formatDate(insp.fecha_inspeccion || insp.fecha_registro_sistema)}</span>
                  {insp.inspector_username && (
                    <span className="text-xs text-slate-400 ml-auto">Inspector: {insp.inspector_username}</span>
                  )}
                </div>
                <p className="font-bold text-slate-800 text-sm">
                  {insp.area_nombre ? `${insp.area_nombre} — ` : ''}
                  {insp.sector_nombre || 'Sin sector'}
                </p>
                <p className="text-slate-600 text-sm mt-2 whitespace-pre-line">{insp.hallazgos_observaciones}</p>
              </div>
            );
          })}
          {sortedInspecciones.length === 0 && (
            <div className="p-8 text-center text-slate-400">No hay inspecciones registradas.</div>
          )}
        </div>
      </div>
    </div>
  );
}
