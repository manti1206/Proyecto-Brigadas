import React, { useState, useEffect } from 'react';
import { Plus, FileText, Eye, Edit, Trash2, ScanLine, X } from 'lucide-react';
import { apiGet, apiPost, apiPut, apiDelete } from '../../services/api.js';
import { extractActaDataFromImage } from '../../utils/ocr.js';
import { formatDate, createEmptyMaterialDetail } from '../../utils/formatters.js';
import ImageUploadBox from '../../components/common/ImageUploadBox.jsx';
import MaterialDetailsTable from '../../components/recepcion/MaterialDetailsTable.jsx';
import ActaOroPrintModal from './ActaOroPrintModal.jsx';

function createInitialForm() {
  return {
    numero_acta: '',
    sector_id: '',
    area_id: '',
    controlador_id: '',
    empresa_id: '',
    cantidad_gramos: '',
    detalles: [createEmptyMaterialDetail()],
    observaciones: '',
    observaciones_acta: '',
    observaciones_concepto: '',
    foto_balanza: null,
  };
}

export default function RecepcionOroView({ db, currentUser, refreshSlices, showToast }) {
  const [viewRecord, setViewRecord] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const [formData, setFormData] = useState(createInitialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOcrUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { base64data, foundGrams, foundSectorId, foundAreaId, foundControladorId } =
        await extractActaDataFromImage(file, db);

      setFormData(prev => {
        const newDetalles = [...prev.detalles];
        if (foundGrams && newDetalles.length > 0) {
          newDetalles[0] = { ...newDetalles[0], bruto: foundGrams };
        }
        return {
          ...prev,
          sector_id: foundSectorId || prev.sector_id,
          area_id: foundAreaId || prev.area_id,
          controlador_id: foundControladorId || prev.controlador_id,
          cantidad_gramos: foundGrams || prev.cantidad_gramos,
          detalles: newDetalles,
          foto_balanza: base64data,
        };
      });
      showToast(`OCR: gramos=${foundGrams || 'N/D'}, sector=${foundSectorId ? 'OK' : 'N/D'}`, 'success');
    } catch (err) {
      showToast('Error OCR: ' + err.message, 'error');
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    if (!formData.sector_id) return;
    let active = true;

    const fetchCorrelative = async () => {
      try {
        const sector = db.sectores.find(s => s.id === parseInt(formData.sector_id, 10));
        const areaId = sector?.area_id;
        const res = await apiGet(`/oro/next-correlative?area_id=${areaId}&t=${Date.now()}`);
        if (active && res.success) {
          const area = db.areas.find(a => a.id === areaId);
          const areaName = area ? area.nombre.toUpperCase() : 'SECTOR';
          const now = new Date();
          const month = String(now.getMonth() + 1).padStart(2, '0');
          const year = now.getFullYear();
          setFormData(prev => ({
            ...prev,
            numero_acta: `CVM-GGP-GPM-${areaName}-AE-${String(res.correlative).padStart(4, '0')}-${month}/${year}`,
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
  }, [formData.sector_id, db.sectores, db.areas]);

  const filteredSectores = db.sectores.filter(s => s.area_id === parseInt(formData.area_id, 10));
  const empresasDelSector = db.empresas.filter(e => e.sector_id === parseInt(formData.sector_id, 10));
  const filteredControladores = db.controladores_campo.filter(c => c.area_id === parseInt(formData.area_id, 10));
  const sortedRecords = [...db.recepcion_oro].sort((a, b) => b.id - a.id);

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
      const data = await apiPost('/oro', {
        numero_acta: formData.numero_acta.toUpperCase(),
        sector_id: parseInt(formData.sector_id, 10),
        empresa_id: parseInt(formData.empresa_id, 10) || null,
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
        await refreshSlices(['recepcion_oro', 'recaudacion_historico', 'log_auditoria']);
        setFormData(createInitialForm());
        showToast('Recepción registrada con éxito', 'success');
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
      const data = await apiPut(`/oro/${editRecord.id}`, {
        cantidad_gramos: editRecord.cantidad_gramos,
        observaciones: editRecord.observaciones,
        observaciones_acta: editRecord.observaciones_acta,
        observaciones_concepto: editRecord.observaciones_concepto,
        peso_fino: editRecord.peso_fino,
        usuario_id: currentUser.id,
      });

      if (data.success) {
        await refreshSlices(['recepcion_oro', 'recaudacion_historico', 'log_auditoria']);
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
    if (!window.confirm('¿Anular esta Acta? Quedará grabado en Auditoría.')) return;
    try {
      const data = await apiDelete(`/oro/${registro.id}`, { usuario_id: currentUser.id });
      if (data.success) {
        await refreshSlices(['recepcion_oro', 'recaudacion_historico', 'log_auditoria']);
        showToast('Acta anulada correctamente', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión al anular', 'error');
    }
  };

  const selectedEmpresa = formData.empresa_id
    ? db.empresas.find(e => e.id === parseInt(formData.empresa_id, 10))
    : null;

  return (
    <div className="relative animate-in fade-in duration-300">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 print:hidden">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-700 col-span-1 h-fit">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Plus size={20} className="text-slate-700" /> Nueva Recepción
          </h3>

          <div className="mb-6 bg-indigo-50 border-2 border-dashed border-indigo-300 rounded-xl p-4 text-center cursor-pointer hover:bg-indigo-100 transition relative overflow-hidden group">
            <input type="file" accept="image/*" onChange={handleOcrUpload} className="hidden" id="ocr-upload" />
            <label htmlFor="ocr-upload" className="flex flex-col items-center justify-center cursor-pointer">
              <ScanLine size={32} className="text-indigo-600 mb-2 transform group-hover:scale-110 transition-transform" />
              <span className="font-bold text-indigo-900">Escaneo Inteligente de Acta</span>
              <span className="text-xs text-indigo-700 mt-1">
                Sube una foto y el sistema extraerá los gramos y adjuntará la imagen automáticamente
              </span>
            </label>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Nº Acta (Automático)</label>
              <input
                type="text"
                readOnly
                required
                className="w-full border rounded p-2 text-sm bg-slate-100 font-bold text-indigo-800"
                value={formData.numero_acta}
                placeholder="Seleccione sector para generar..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Área (Sector Principal)</label>
              <select
                required
                className="w-full border rounded p-2 text-sm bg-slate-50 font-bold text-slate-900"
                value={formData.area_id}
                onChange={e =>
                  setFormData({
                    ...formData,
                    area_id: e.target.value,
                    sector_id: '',
                    empresa_id: '',
                    controlador_id: '',
                    numero_acta: '',
                  })
                }
              >
                <option value="">Seleccione Área...</option>
                {db.areas.map(a => (
                  <option key={a.id} value={a.id}>{a.nombre}</option>
                ))}
              </select>
            </div>

            <div className={!formData.area_id ? 'opacity-50 pointer-events-none' : ''}>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Punto de Control</label>
              <select
                required
                className="w-full border rounded p-2 text-sm bg-slate-50 font-bold text-indigo-700"
                value={formData.sector_id}
                onChange={e => setFormData({ ...formData, sector_id: e.target.value, empresa_id: '' })}
              >
                <option value="">{formData.area_id ? 'Seleccione Punto de Control...' : 'Primero elija Área'}</option>
                {filteredSectores.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
            </div>

            <div className={!formData.sector_id ? 'opacity-50 pointer-events-none' : ''}>
              <label className="block text-xs font-bold text-purple-700 uppercase mb-1">Empresa Aliada</label>
              <select
                required
                className="w-full border border-purple-200 rounded p-2 text-sm bg-purple-50 font-bold text-purple-900"
                value={formData.empresa_id}
                onChange={e => setFormData({ ...formData, empresa_id: e.target.value })}
              >
                <option value="">{formData.sector_id ? 'Seleccione Empresa Aliada...' : 'Primero elija Sector'}</option>
                {empresasDelSector.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.nombre} (RIF: {emp.rif})</option>
                ))}
              </select>
            </div>

            {selectedEmpresa && (
              <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                <p className="text-sm font-black text-purple-900">{selectedEmpresa.nombre}</p>
                <p className="text-xs text-purple-700">RIF: {selectedEmpresa.rif}</p>
                <p className="text-xs text-purple-600 mt-1">
                  Representante: {selectedEmpresa.responsable_nombre} | C.I: {selectedEmpresa.responsable_cedula}
                </p>
              </div>
            )}

            <div className={!formData.area_id ? 'opacity-50 pointer-events-none' : ''}>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Controlador de Campo (Funcionario)
              </label>
              <select
                required
                className="w-full border rounded p-2 text-sm bg-amber-50 font-bold text-amber-900"
                value={formData.controlador_id}
                onChange={e => setFormData({ ...formData, controlador_id: e.target.value })}
              >
                <option value="">{formData.area_id ? 'Seleccione Controlador...' : 'Primero elija Área'}</option>
                {filteredControladores.map(c => (
                  <option key={c.id} value={c.id}>{c.nombre} ({c.cedula})</option>
                ))}
              </select>
            </div>

            <MaterialDetailsTable
              detalles={formData.detalles}
              totalGramos={formData.cantidad_gramos}
              accent="amber"
              onChange={(detalles, cantidad_gramos) =>
                setFormData(prev => ({ ...prev, detalles, cantidad_gramos }))
              }
            />

            <ImageUploadBox
              id="foto-oro"
              label="Foto Evidencia"
              value={formData.foto_balanza}
              onChange={value => setFormData(prev => ({ ...prev, foto_balanza: value }))}
              accent="amber"
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Observaciones del Acta <span className="text-slate-400 font-normal normal-case">(cuadro grande inferior)</span>
              </label>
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
                isSubmitting ? 'bg-amber-400 cursor-not-allowed' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {isSubmitting ? 'Guardando...' : 'Registrar Recepción'}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 col-span-1 xl:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2 flex items-center gap-2">
            <FileText size={20} /> Historial de Recepciones
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Acta</th>
                  <th className="p-3">Área / Sector</th>
                  <th className="p-3">Alianza</th>
                  <th className="p-3 text-right">Gramos</th>
                  <th className="p-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sortedRecords.map(reg => (
                  <tr key={reg.id} className={`border-b hover:bg-slate-50 ${reg.eliminado ? 'bg-red-50/30 opacity-60' : ''}`}>
                    <td className="p-3 text-xs font-bold">{formatDate(reg.fecha_operacion_real || reg.fecha_recepcion)}</td>
                    <td className="p-3 font-mono font-bold">{reg.numero_acta}</td>
                    <td className="p-3 text-xs font-bold text-slate-500 uppercase">
                      <div className="flex flex-col">
                        {reg.sector_principal || 'S/S'}
                        <span className="text-indigo-700 font-bold">{reg.sector_nombre}</span>
                      </div>
                    </td>
                    <td className="p-3 text-xs font-bold text-slate-500 uppercase">{reg.empresa_nombre || 'Sin Alianza'}</td>
                    <td className="p-3 text-xs font-black text-amber-600 text-right">{reg.cantidad_gramos} g</td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => setViewRecord(reg)} className="p-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
                          <Eye size={16} />
                        </button>
                        {!reg.eliminado ? (
                          <>
                            <button onClick={() => setEditRecord({ ...reg })} className="p-1.5 bg-amber-100 text-amber-700 rounded hover:bg-amber-200">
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
              <span>Editar Acta {editRecord.numero_acta}</span>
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
                  className="w-full border rounded p-2 text-xl font-black text-right text-amber-700 bg-amber-50"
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
                <button type="submit" className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded font-bold text-sm transition">
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewRecord && (
        <ActaOroPrintModal record={viewRecord} onClose={() => setViewRecord(null)} />
      )}
    </div>
  );
}
