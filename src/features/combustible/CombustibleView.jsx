import React, { useState } from 'react';
import { Droplets } from 'lucide-react';
import { apiPost } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function CombustibleView({ db, currentUser, refreshSlices, showToast }) {
  const [formData, setFormData] = useState({ area_id: '', sector_id: '', equipo: '', litros: '' });

  const sectoresFiltrados = formData.area_id
    ? db.sectores.filter(s => s.area_id === parseInt(formData.area_id, 10))
    : db.sectores;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.sector_id) {
      showToast('Debe seleccionar un sector', 'error');
      return;
    }

    try {
      const data = await apiPost('/combustible', {
        sector_id: parseInt(formData.sector_id, 10),
        vehiculo_equipo: formData.equipo,
        cantidad_litros: parseFloat(formData.litros),
        usuario_despacho_id: currentUser.id,
      });

      if (data.success) {
        await refreshSlices(['despacho_combustible', 'log_auditoria']);
        setFormData({ area_id: '', sector_id: '', equipo: '', litros: '' });
        showToast('Despacho registrado', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <Droplets className="text-slate-600" /> Nuevo Despacho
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
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Equipo / Vehículo</label>
            <input
              type="text"
              required
              maxLength={50}
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.equipo}
              onChange={e => setFormData({ ...formData, equipo: e.target.value })}
              placeholder="Ej. Camión Volteo 01"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Litros Despachados</label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              className="w-full border rounded p-2 text-2xl font-black text-slate-700 text-right bg-slate-100"
              value={formData.litros}
              onChange={e => setFormData({ ...formData, litros: e.target.value })}
            />
          </div>
          <button type="submit" className="w-full bg-slate-800 text-white font-bold py-3 rounded-lg hover:bg-slate-900 transition">
            Registrar Despacho
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2">
        <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Registro de Despachos</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-3">Fecha</th>
                <th className="p-3">Guía</th>
                <th className="p-3">Área / Sector</th>
                <th className="p-3">Equipo</th>
                <th className="p-3 text-right">Litros</th>
              </tr>
            </thead>
            <tbody>
              {db.despacho_combustible.map(reg => (
                <tr key={reg.id} className="border-b hover:bg-slate-50">
                  <td className="p-3 text-xs text-slate-500">{formatDateTime(reg.fecha_operacion_real || reg.fecha_registro_sistema)}</td>
                  <td className="p-3 font-mono text-xs text-slate-600">{reg.numero_guia || '—'}</td>
                  <td className="p-3">
                    <div className="flex flex-col">
                      <span className="font-bold text-indigo-700 text-xs">{reg.area_nombre || '—'}</span>
                      <span className="text-xs text-slate-500">{reg.sector_nombre || '—'}</span>
                    </div>
                  </td>
                  <td className="p-3 text-slate-700">{reg.vehiculo_equipo || '—'}</td>
                  <td className="p-3 text-right font-mono font-black text-lg">{reg.cantidad_litros} L</td>
                </tr>
              ))}
              {db.despacho_combustible.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-slate-400">No hay despachos registrados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
