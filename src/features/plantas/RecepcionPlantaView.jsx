import React, { useState, useEffect } from 'react';
import { Plus, FileText, Eye, Edit, Trash2, X } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../services/api.js';
import { formatDate, createEmptyMaterialDetail } from '../../utils/formatters.js';
import ImageUploadBox from '../../components/common/ImageUploadBox.jsx';
import MaterialDetailsTable from '../../components/recepcion/MaterialDetailsTable.jsx';
import ActaPlantaPrintModal from './ActaPlantaPrintModal.jsx';

function createInitialForm() {
  return {
    numero_acta: '',
    planta_id: '',
    controlador_id: '',
    cantidad_gramos: '',
    detalles: [createEmptyMaterialDetail()],
    observaciones: '',
    observaciones_acta: '',
    observaciones_concepto: '',
    foto_balanza: null,
  };
}

export default function RecepcionPlantaView({ db, currentUser, refreshSlices, showToast }) {
  const [viewRecord, setViewRecord] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [formData, setFormData] = useState(createInitialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!formData.planta_id) return;
    let active = true;

    const fetchCorrelative = async () => {
      try {
        const res = await apiGet(`/recepcion-planta/next-correlative?planta_id=${formData.planta_id}&t=${Date.now()}`);
        if (active && res.success) {
          const planta = db.plantas.find(p => p.id === parseInt(formData.planta_id, 10));
          const plantaName = planta ? planta.nombre.toUpperCase().replace(/\s+/g, '-') : 'PLANTA';
          const now = new Date();
          const month = String(now.getMonth() + 1).padStart(2, '0');
          const year = now.getFullYear();
          setFormData(prev => ({
            ...prev,
            numero_acta: `CVM-GGP-GPM-PLANTA-${plantaName}-AE-${String(res.correlative).padStart(4, '0')}-${month}/${year}`,
          }));
        }
      } catch (err) {
        console.error('Error correlative:', err);
      }
    };

    fetchCorrelative();
    return () => {
      active = false;
    };
  }, [formData.planta_id, db.plantas]);

  const sortedRecords = [...db.recepcion_planta].sort((a, b) => b.id - a.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!formData.cantidad_gramos || parseFloat(formData.cantidad_gramos) <= 0) {
      showToast('La cantidad de gramos debe ser mayor a 0', 'error');
      return;
    }
    if (!formData.foto_balanza) {
      showToast('Debe adjuntar la foto de evidencia de la balanza', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const data = await apiPost('/recepcion-planta', {
        numero_acta: formData.numero_acta.toUpperCase(),
        planta_id: parseInt(formData.planta_id, 10),
        controlador_id: parseInt(formData.controlador_id, 10) || null,
        cantidad_gramos: parseFloat(formData.cantidad_gramos),
        observaciones: formData.observaciones || null,
        observaciones_acta: formData.observaciones_acta || null,
        observaciones_concepto: formData.observaciones_concepto || null,
        foto_balanza: formData.foto_balanza,
        usuario_receptor_id: currentUser.id,
        detalles: formData.detalles,
      });

      if (data.success) {
        await refreshSlices(['recepcion_planta', 'recaudacion_historico', 'log_auditoria']);
        setFormData(createInitialForm());
        showToast('Recepción en planta registrada con éxito', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión al guardar.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await apiPut(`/recepcion-planta/${editRecord.id}`, {
        cantidad_gramos: editRecord.cantidad_gramos,
        observaciones: editRecord.observaciones,
        observaciones_acta: editRecord.observaciones_acta,
        observaciones_concepto: editRecord.observaciones_concepto,
        peso_fino: editRecord.peso_fino,
        usuario_id: currentUser.id,
      });
      if (data.success) {
        await refreshSlices(['recepcion_planta', 'recaudacion_historico', 'log_auditoria']);
        setEditRecord(null);
        showToast('Acta editada correctamente', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  const handleSoftDelete = async (registro) => {
    if (!window.confirm('¿Anular esta Acta de Planta? Quedará grabado en Auditoría.')) return;
    try {
      const data = await apiDelete(`/recepcion-planta/${registro.id}`, { usuario_id: currentUser.id });
      if (data.success) {
        await refreshSlices(['recepcion_planta', 'recaudacion_historico', 'log_auditoria']);
        showToast('Acta anulada correctamente', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión al anular', 'error');
    }
  };

  return (
    <div className="relative animate-in fade-in duration-300">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 print:hidden">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-200 col-span-1 h-fit">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Plus size={20} className="text-emerald-500" /> Nueva Recepción Planta
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nº Acta (Automático)</label>
              <input
                type="text"
                readOnly
                required
                className="w-full border rounded p-2 text-sm bg-slate-100 font-bold text-emerald-800"
                value={formData.numero_acta}
                placeholder="Seleccione planta para generar..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Seleccionar Planta</label>
              <select
                required
                className="w-full border rounded p-2 text-sm bg-emerald-50 font-bold text-emerald-900"
                value={formData.planta_id}
                onChange={e => setFormData({ ...formData, planta_id: e.target.value, numero_acta: '' })}
              >
                <option value="">Seleccione Planta...</option>
                {db.plantas.map(p => (
                  <option key={p.id} value={p.id}>{p.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Controlador de Campo</label>
              <select
                required
                className="w-full border rounded p-2 text-sm bg-slate-50 font-bold text-slate-900"
                value={formData.controlador_id}
                onChange={e => setFormData({ ...formData, controlador_id: e.target.value })}
              >
                <option value="">Seleccione Controlador...</option>
                {db.controladores_campo.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} ({c.cedula})</option>
                ))}
              </select>
            </div>

            <MaterialDetailsTable
              detalles={formData.detalles}
              totalGramos={formData.cantidad_gramos}
              accent="emerald"
              onChange={(detalles, cantidad_gramos) =>
                setFormData(prev => ({ ...prev, detalles, cantidad_gramos }))
              }
            />

            <ImageUploadBox
              id="foto-planta"
              label="Foto Evidencia"
              value={formData.foto_balanza}
              onChange={value => setFormData(prev => ({ ...prev, foto_balanza: value }))}
              accent="emerald"
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones</label>
              <textarea
                rows="3"
                className="w-full border rounded p-2 text-sm bg-slate-50"
                value={formData.observaciones_acta}
                onChange={e => setFormData({ ...formData, observaciones_acta: e.target.value })}
                placeholder="Opcional"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full text-white font-bold py-3 rounded-lg transition ${
                isSubmitting ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isSubmitting ? 'Guardando...' : 'Registrar Recepción Planta'}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 col-span-1 xl:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2 flex items-center gap-2">
            <FileText size={20} /> Historial de Recepciones Planta
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Acta</th>
                  <th className="p-3">Planta</th>
                  <th className="p-3 text-right">Gramos</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sortedRecords.map(reg => (
                  <tr key={reg.id} className={`border-b hover:bg-slate-50 ${reg.eliminado ? 'bg-red-50/30 opacity-60' : ''}`}>
                    <td className="p-3 text-xs font-bold">{formatDate(reg.fecha_operacion_real || reg.fecha_registro_sistema)}</td>
                    <td className="p-3 font-mono font-bold text-emerald-700">{reg.numero_acta}</td>
                    <td className="p-3 text-xs font-bold text-slate-500 uppercase">{reg.planta_nombre || 'S/N'}</td>
                    <td className="p-3 text-xs font-black text-emerald-600 text-right">{reg.cantidad_gramos} g</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => setViewRecord(reg)} className="p-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                          <Eye size={16} />
                        </button>
                        {!reg.eliminado ? (
                          <>
                            <button onClick={() => setEditRecord({ ...reg })} className="p-1.5 bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200">
                              <Edit size={16} />
                            </button>
                            <button onClick={() => handleSoftDelete(reg)} className="p-1.5 bg-red-100 text-red-700 rounded hover:bg-red-200">
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] font-bold text-red-500 uppercase ml-2">Anulado</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {editRecord && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 print:hidden">
          <div className="bg-white p-6 rounded-xl max-w-lg w-full">
            <h3 className="font-bold text-lg mb-4 flex justify-between items-center">
              <span>Editar Acta Planta {editRecord.numero_acta}</span>
              <button onClick={() => setEditRecord(null)} className="text-slate-400 hover:text-slate-800">
                <X size={20} />
              </button>
            </h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cantidad (Gramos)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full border rounded p-2 text-xl font-black text-right text-emerald-700 bg-emerald-50"
                  value={editRecord.cantidad_gramos}
                  onChange={e => setEditRecord({ ...editRecord, cantidad_gramos: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones / Concepto</label>
                <input
                  type="text"
                  className="w-full border rounded p-2 text-sm"
                  value={editRecord.observaciones_concepto || ''}
                  onChange={e => setEditRecord({ ...editRecord, observaciones_concepto: e.target.value })}
                  placeholder="Ej: ORO NATIVO..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Peso Fino (GR)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full border rounded p-2 text-sm"
                  value={editRecord.peso_fino || ''}
                  onChange={e => setEditRecord({ ...editRecord, peso_fino: e.target.value })}
                  placeholder="Opcional"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Observaciones del Acta</label>
                <textarea
                  rows="2"
                  className="w-full border rounded p-2 text-sm"
                  value={editRecord.observaciones_acta || ''}
                  onChange={e => setEditRecord({ ...editRecord, observaciones_acta: e.target.value })}
                />
              </div>
              <div className="flex gap-2 justify-end mt-4">
                <button type="button" onClick={() => setEditRecord(null)} className="px-4 py-2 bg-slate-200 rounded font-bold text-sm">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold text-sm transition">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewRecord && (
        <ActaPlantaPrintModal record={viewRecord} onClose={() => setViewRecord(null)} />
      )}
    </div>
  );
}
