import React, { useState, useEffect } from 'react';
import {
  Building2, User, FileText, X, Plus,
  Save, Edit, Trash2, Image as ImageIcon, Calendar, AlertTriangle,
  Fuel, Cog, Compass, ChevronRight, CheckCircle2,
  Info, ZoomIn, Printer, Scale,
} from 'lucide-react';
import { apiGet, apiPost, apiDelete } from '../../services/api.js';
import { formatDate, formatDateTime, formatNumber } from '../../utils/formatters.js';
import ImageUploadBox from '../../components/common/ImageUploadBox.jsx';
import SectionCard from './SectionCard.jsx';
import FichaPrintModal from './FichaPrintModal.jsx';

const MOLINO_TIPOS = [
  'Molino de Bola',
  'Molino de Mandíbula',
  'Molino de Rodillo',
  'Molino de Martillo',
  'Molino de Impacto',
  'Otro',
];

const EMPTY_FORM = {
  plan_arrime_monto: '',
  plan_arrime_descripcion: '',
  tiene_deuda: false,
  deuda_monto: '',
  deuda_descripcion: '',
  combustible_gasolina_litros: '',
  combustible_diesel_litros: '',
  coordenada_este: '',
  coordenada_norte: '',
  observaciones: '',
  molinos: [{ tipo_molino: '', cantidad: 1, observaciones: '' }],
};

const EMPTY_IMG_FORM = { titulo: '', descripcion: '', fecha_inspeccion: '', imagen_base64: null };

export default function FichasCaracterizacionView({ db, refreshSlices, showToast }) {
  const [areaId, setAreaId] = useState('');
  const [sectorId, setSectorId] = useState('');
  const [empresas, setEmpresas] = useState([]);
  const [selected, setSelected] = useState(null);
  const [ficha, setFicha] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [zoomImg, setZoomImg] = useState(null);
  const [printMode, setPrintMode] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [imgForm, setImgForm] = useState(EMPTY_IMG_FORM);
  const [addingImg, setAddingImg] = useState(false);
  const [savingImg, setSavingImg] = useState(false);

  const sectoresFiltrados = db.sectores.filter(s => s.area_id === parseInt(areaId, 10));

  const handleAreaChange = (nextAreaId) => {
    setAreaId(nextAreaId);
    setSectorId('');
    setSelected(null);
    setFicha(null);
    setEditMode(false);
    if (!nextAreaId) {
      setEmpresas([]);
    }
  };

  const handleSectorChange = (nextSectorId) => {
    setSectorId(nextSectorId);
    setSelected(null);
    setFicha(null);
    setEditMode(false);
  };

  useEffect(() => {
    if (!areaId && !sectorId) return;
    let cancelled = false;
    const params = sectorId ? `sector_id=${sectorId}` : `area_id=${areaId}`;

    apiGet(`/fichas-empresas?${params}`)
      .then(data => {
        if (!cancelled) {
          setEmpresas(data.success ? data.data || [] : []);
        }
      })
      .catch(() => {
        if (!cancelled) setEmpresas([]);
      });

    return () => {
      cancelled = true;
    };
  }, [areaId, sectorId]);

  const selectEmpresa = async (emp) => {
    setSelected(emp);
    setEditMode(false);
    setLoading(true);
    try {
      const res = await apiGet(`/fichas/${emp.id}`);
      if (res.success && res.data) {
        setFicha(res.data);
        setForm({
          plan_arrime_monto: res.data.plan_arrime_monto || '',
          plan_arrime_descripcion: res.data.plan_arrime_descripcion || '',
          tiene_deuda: !!res.data.tiene_deuda,
          deuda_monto: res.data.deuda_monto || '',
          deuda_descripcion: res.data.deuda_descripcion || '',
          combustible_gasolina_litros: res.data.combustible_gasolina_litros || '',
          combustible_diesel_litros: res.data.combustible_diesel_litros || '',
          coordenada_este: res.data.coordenada_este || '',
          coordenada_norte: res.data.coordenada_norte || '',
          observaciones: res.data.observaciones || '',
          molinos:
            res.data.molinos && res.data.molinos.length > 0
              ? res.data.molinos.map(m => ({
                  tipo_molino: m.tipo_molino,
                  cantidad: m.cantidad,
                  observaciones: m.observaciones || '',
                }))
              : [{ tipo_molino: '', cantidad: 1, observaciones: '' }],
        });
      } else {
        setFicha(null);
        setForm(EMPTY_FORM);
      }
    } catch {
      showToast('Error cargando ficha', 'error');
    }
    setLoading(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        empresa_id: selected.id,
        ...form,
        deuda_monto: form.tiene_deuda ? form.deuda_monto : 0,
        deuda_descripcion: form.tiene_deuda ? form.deuda_descripcion : '',
      };
      const res = await apiPost('/fichas', payload);
      if (res.success) {
        showToast('Ficha guardada correctamente', 'success');
        setEditMode(false);
        await refreshSlices(['fichas_caracterizacion']);
        await selectEmpresa(selected);
      } else {
        showToast('Error: ' + res.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  const handleSaveImg = async () => {
    if (!imgForm.imagen_base64 || !imgForm.fecha_inspeccion) {
      showToast('Imagen y fecha son obligatorias', 'error');
      return;
    }
    setSavingImg(true);
    try {
      const res = await apiPost(`/fichas/${selected.id}/imagenes`, {
        ...imgForm,
        ficha_id: ficha?.id || null,
      });
      if (res.success) {
        showToast('Imagen guardada', 'success');
        setAddingImg(false);
        setImgForm(EMPTY_IMG_FORM);
        await selectEmpresa(selected);
      } else {
        showToast('Error: ' + res.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
    setSavingImg(false);
  };

  const handleDeleteImg = async (imgId) => {
    if (!window.confirm('¿Eliminar esta imagen?')) return;
    try {
      const res = await apiDelete(`/fichas-imagen/${imgId}`);
      if (res.success) {
        showToast('Imagen eliminada', 'success');
        await selectEmpresa(selected);
      } else {
        showToast('Error: ' + res.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  const openZoom = async (imgId) => {
    try {
      const res = await apiGet(`/fichas-imagen/${imgId}`);
      if (res.success) setZoomImg(res.data);
    } catch {
      showToast('Error cargando imagen', 'error');
    }
  };

  const addMolino = () =>
    setForm(prev => ({
      ...prev,
      molinos: [...prev.molinos, { tipo_molino: '', cantidad: 1, observaciones: '' }],
    }));

  const removeMolino = (idx) =>
    setForm(prev => ({ ...prev, molinos: prev.molinos.filter((_, i) => i !== idx) }));

  const updateMolino = (idx, field, val) =>
    setForm(prev => {
      const molinos = [...prev.molinos];
      molinos[idx] = { ...molinos[idx], [field]: val };
      return { ...prev, molinos };
    });

  return (
    <div className="animate-in fade-in duration-300 space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-600 p-5">
          <h2 className="text-white font-black text-lg flex items-center gap-2">
            <FileText size={22} /> Fichas de Caracterización
          </h2>
          <p className="text-emerald-100 text-sm mt-1">
            Seleccione el Área y Sector para consultar las empresas/alianzas registradas
          </p>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-black text-slate-600 uppercase mb-1 tracking-wider">
              Área
            </label>
            <select
              value={areaId}
              onChange={e => handleAreaChange(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 bg-slate-50 focus:border-emerald-500 focus:outline-none transition"
            >
              <option value="">Seleccione un área...</option>
              {db.areas.map(a => (
                <option key={a.id} value={a.id}>{a.nombre}</option>
              ))}
            </select>
          </div>
          <div className={!areaId ? 'opacity-40 pointer-events-none' : ''}>
            <label className="block text-xs font-black text-slate-600 uppercase mb-1 tracking-wider">
              Sector / Punto de Control
            </label>
            <select
              value={sectorId}
              onChange={e => handleSectorChange(e.target.value)}
              className="w-full border-2 border-slate-200 rounded-xl p-3 text-sm font-bold text-slate-800 bg-slate-50 focus:border-emerald-500 focus:outline-none transition"
            >
              <option value="">Todos los sectores</option>
              {sectoresFiltrados.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {areaId && (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden sticky top-4">
              <div className="p-4 bg-slate-50 border-b border-slate-200">
                <h3 className="font-black text-slate-700 text-sm uppercase tracking-wider flex items-center gap-2">
                  <Building2 size={16} className="text-emerald-600" />
                  Empresas / Alianzas
                  <span className="ml-auto bg-emerald-100 text-emerald-700 text-xs font-black px-2 py-0.5 rounded-full">
                    {empresas.length}
                  </span>
                </h3>
              </div>
              <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
                {empresas.length === 0 ? (
                  <div className="p-6 text-center text-slate-400">
                    <Building2 size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm">Sin empresas en esta selección</p>
                  </div>
                ) : (
                  empresas.map(emp => (
                    <button
                      key={emp.id}
                      onClick={() => selectEmpresa(emp)}
                      className={`w-full text-left p-4 transition hover:bg-emerald-50 flex items-center gap-3 ${
                        selected?.id === emp.id ? 'bg-emerald-50 border-l-4 border-emerald-500' : 'border-l-4 border-transparent'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                          selected?.id === emp.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {emp.nombre.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 text-sm truncate">{emp.nombre}</p>
                        <p className="text-xs text-slate-500 truncate">RIF: {emp.rif}</p>
                      </div>
                      <ChevronRight size={14} className="shrink-0 text-slate-300 ml-auto" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-3 space-y-5">
            {!selected ? (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-16 text-center text-slate-400">
                <FileText size={48} className="mx-auto mb-3 opacity-20" />
                <p className="font-bold text-lg">Seleccione una empresa</p>
                <p className="text-sm mt-1">para ver o editar su ficha de caracterización</p>
              </div>
            ) : loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-400">
                <div className="animate-spin w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="font-bold">Cargando ficha...</p>
              </div>
            ) : (
              <>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-800 to-slate-700 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white font-black text-2xl shrink-0">
                      {selected.nombre.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-white font-black text-xl leading-tight truncate">{selected.nombre}</h2>
                      <div className="flex flex-wrap gap-3 mt-1">
                        <span className="text-slate-300 text-sm">RIF: <strong className="text-white">{selected.rif}</strong></span>
                        <span className="text-slate-300 text-sm">Sector: <strong className="text-emerald-300">{selected.sector_nombre}</strong></span>
                        <span className="text-slate-300 text-sm">Área: <strong className="text-teal-300">{selected.area_nombre}</strong></span>
                      </div>
                      <p className="text-slate-400 text-sm mt-1">
                        <User size={12} className="inline mr-1" />
                        {selected.responsable_nombre} — C.I: {selected.responsable_cedula}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {!editMode && ficha && (
                        <button
                          onClick={() => setPrintMode(true)}
                          className="flex items-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold px-4 py-2 rounded-xl text-sm transition"
                        >
                          <Printer size={15} /> Imprimir
                        </button>
                      )}
                      {!editMode && (
                        <button
                          onClick={() => setEditMode(true)}
                          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-2 rounded-xl text-sm transition"
                        >
                          <Edit size={15} /> {ficha ? 'Editar Ficha' : 'Crear Ficha'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {editMode ? (
                  <form onSubmit={handleSave} className="space-y-4">
                    <SectionCard icon={<Scale size={18} />} title="Plan de Arrime (en Gramos de Oro)" color="emerald">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                          <label className="label-field text-amber-800">Gramos Mensuales Estipulados</label>
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              className="inp font-black text-amber-700 text-lg border-amber-300"
                              value={form.plan_arrime_monto}
                              onChange={e => setForm(p => ({ ...p, plan_arrime_monto: e.target.value }))}
                              placeholder="0.00"
                            />
                            <span className="font-black text-amber-600 text-lg shrink-0">g</span>
                          </div>
                        </div>
                        <div>
                          <label className="label-field">Descripción / Concepto</label>
                          <textarea
                            rows={3}
                            className="inp resize-none"
                            value={form.plan_arrime_descripcion}
                            onChange={e => setForm(p => ({ ...p, plan_arrime_descripcion: e.target.value }))}
                            placeholder="Ej. Pago mensual estipulado por producción minera..."
                          />
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard icon={<AlertTriangle size={18} />} title="Deudas" color="red">
                      <div className="flex items-center gap-3 mb-4">
                        <input
                          type="checkbox"
                          id="tiene_deuda"
                          checked={form.tiene_deuda}
                          onChange={e => setForm(p => ({ ...p, tiene_deuda: e.target.checked }))}
                          className="w-5 h-5 accent-red-600 cursor-pointer"
                        />
                        <label htmlFor="tiene_deuda" className="font-bold text-slate-700 cursor-pointer">
                          Esta empresa posee deudas pendientes
                        </label>
                      </div>
                      {form.tiene_deuda && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-red-50 p-4 rounded-xl border border-red-200">
                          <div>
                            <label className="label-field text-red-700">Monto de Deuda</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              className="inp border-red-300"
                              value={form.deuda_monto}
                              onChange={e => setForm(p => ({ ...p, deuda_monto: e.target.value }))}
                              placeholder="0.00"
                            />
                          </div>
                          <div>
                            <label className="label-field text-red-700">Descripción de la Deuda</label>
                            <input
                              type="text"
                              className="inp border-red-300"
                              value={form.deuda_descripcion}
                              onChange={e => setForm(p => ({ ...p, deuda_descripcion: e.target.value }))}
                              placeholder="Ej. Arrime pendiente Enero-Feb..."
                            />
                          </div>
                        </div>
                      )}
                    </SectionCard>

                    <SectionCard icon={<Cog size={18} />} title="Tipos de Molino" color="indigo">
                      <div className="space-y-3">
                        {form.molinos.map((m, idx) => (
                          <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <div className="col-span-5">
                              <label className="label-field">Tipo de Molino</label>
                              <select className="inp" value={m.tipo_molino} onChange={e => updateMolino(idx, 'tipo_molino', e.target.value)}>
                                <option value="">Seleccione...</option>
                                {MOLINO_TIPOS.map(t => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            </div>
                            <div className="col-span-2">
                              <label className="label-field">Cantidad</label>
                              <input
                                type="number"
                                min="1"
                                className="inp text-center font-black"
                                value={m.cantidad}
                                onChange={e => updateMolino(idx, 'cantidad', e.target.value)}
                              />
                            </div>
                            <div className="col-span-4">
                              <label className="label-field">Observaciones</label>
                              <input
                                type="text"
                                className="inp"
                                placeholder="Marca, modelo..."
                                value={m.observaciones}
                                onChange={e => updateMolino(idx, 'observaciones', e.target.value)}
                              />
                            </div>
                            <div className="col-span-1 pt-4 flex justify-end">
                              {form.molinos.length > 1 && (
                                <button type="button" onClick={() => removeMolino(idx)} className="text-red-400 hover:text-red-600 transition">
                                  <X size={18} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addMolino}
                          className="w-full border-2 border-dashed border-indigo-300 text-indigo-600 font-bold text-sm py-2 rounded-xl hover:bg-indigo-50 transition flex items-center justify-center gap-2"
                        >
                          <Plus size={16} /> Agregar tipo de molino
                        </button>
                      </div>
                    </SectionCard>

                    <SectionCard icon={<Fuel size={18} />} title="Combustible Mensual" color="amber">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                          <label className="label-field text-amber-800">Gasolina (Litros/mes)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="inp border-amber-300 font-black text-amber-700 text-lg"
                            value={form.combustible_gasolina_litros}
                            onChange={e => setForm(p => ({ ...p, combustible_gasolina_litros: e.target.value }))}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-300">
                          <label className="label-field text-slate-700">Diesel (Litros/mes)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="inp font-black text-slate-700 text-lg"
                            value={form.combustible_diesel_litros}
                            onChange={e => setForm(p => ({ ...p, combustible_diesel_litros: e.target.value }))}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard icon={<Compass size={18} />} title="Coordenadas del Frente de Trabajo" color="teal">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label-field">Coordenada ESTE</label>
                          <input
                            type="text"
                            className="inp font-mono font-bold"
                            value={form.coordenada_este}
                            onChange={e => setForm(p => ({ ...p, coordenada_este: e.target.value }))}
                            placeholder="Ej. 748320.5"
                          />
                        </div>
                        <div>
                          <label className="label-field">Coordenada NORTE</label>
                          <input
                            type="text"
                            className="inp font-mono font-bold"
                            value={form.coordenada_norte}
                            onChange={e => setForm(p => ({ ...p, coordenada_norte: e.target.value }))}
                            placeholder="Ej. 962141.3"
                          />
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard icon={<Info size={18} />} title="Observaciones Generales" color="slate">
                      <textarea
                        rows={3}
                        className="inp resize-none"
                        value={form.observaciones}
                        onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))}
                        placeholder="Notas relevantes sobre esta empresa/alianza..."
                      />
                    </SectionCard>

                    <div className="flex gap-3 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditMode(false)}
                        className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition flex items-center gap-2"
                      >
                        <Save size={16} /> Guardar Ficha
                      </button>
                    </div>
                  </form>
                ) : ficha ? (
                  <div className="space-y-4">
                    <SectionCard icon={<Scale size={18} />} title="Plan de Arrime" color="emerald">
                      <div className="flex flex-wrap gap-6 items-center">
                        <div className="bg-amber-50 border border-amber-200 rounded-xl px-6 py-4 text-center">
                          <p className="text-xs text-amber-700 uppercase font-black">Gramos Mensuales</p>
                          <p className="text-4xl font-black text-amber-700 mt-1">
                            {formatNumber(ficha.plan_arrime_monto)}<span className="text-xl ml-1">g</span>
                          </p>
                          <p className="text-xs text-amber-500 mt-1">oro / mes</p>
                        </div>
                        {ficha.plan_arrime_descripcion && (
                          <div className="flex-1">
                            <p className="text-xs text-slate-500 uppercase font-bold">Descripción</p>
                            <p className="text-slate-700 font-medium mt-1">{ficha.plan_arrime_descripcion}</p>
                          </div>
                        )}
                      </div>
                    </SectionCard>

                    <SectionCard icon={<AlertTriangle size={18} />} title="Estado de Deudas" color={ficha.tiene_deuda ? 'red' : 'slate'}>
                      {ficha.tiene_deuda ? (
                        <div className="flex flex-wrap gap-6 items-start">
                          <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-4 text-center">
                            <p className="text-xs text-red-600 uppercase font-black">Gramos Adeudados</p>
                            <p className="text-3xl font-black text-red-700 mt-1">
                              {formatNumber(ficha.deuda_monto)}<span className="text-lg ml-1">g</span>
                            </p>
                            <p className="text-xs text-red-500 mt-1">oro pendiente</p>
                          </div>
                          {ficha.deuda_descripcion && (
                            <div className="flex-1">
                              <p className="text-xs text-red-600 uppercase font-bold">Descripción</p>
                              <p className="text-slate-700 mt-1">{ficha.deuda_descripcion}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-emerald-700 font-bold">
                          <CheckCircle2 size={20} className="text-emerald-500" /> Sin deudas registradas
                        </div>
                      )}
                    </SectionCard>

                    <SectionCard icon={<Cog size={18} />} title="Tipos de Molino" color="indigo">
                      {ficha.molinos && ficha.molinos.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {ficha.molinos.map((m, i) => (
                            <div key={m.id || i} className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-center">
                              <p className="text-3xl font-black text-indigo-700">{m.cantidad}</p>
                              <p className="font-bold text-slate-800 text-sm mt-1">{m.tipo_molino}</p>
                              {m.observaciones && <p className="text-xs text-slate-500 mt-1">{m.observaciones}</p>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-400 italic text-sm">Sin molinos registrados</p>
                      )}
                    </SectionCard>

                    <SectionCard icon={<Fuel size={18} />} title="Consumo Mensual de Combustible" color="amber">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                          <p className="text-xs text-amber-700 font-black uppercase">Gasolina</p>
                          <p className="text-3xl font-black text-amber-700 mt-1">{formatNumber(ficha.combustible_gasolina_litros, 0)}</p>
                          <p className="text-xs text-amber-600 mt-1">litros / mes</p>
                        </div>
                        <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 text-center">
                          <p className="text-xs text-slate-600 font-black uppercase">Diesel</p>
                          <p className="text-3xl font-black text-slate-700 mt-1">{formatNumber(ficha.combustible_diesel_litros, 0)}</p>
                          <p className="text-xs text-slate-500 mt-1">litros / mes</p>
                        </div>
                      </div>
                    </SectionCard>

                    <SectionCard icon={<Compass size={18} />} title="Coordenadas del Frente de Trabajo" color="teal">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                          <p className="text-xs text-teal-700 font-black uppercase tracking-wider mb-1">ESTE</p>
                          <p className="font-mono font-black text-teal-800 text-lg">{ficha.coordenada_este || '—'}</p>
                        </div>
                        <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
                          <p className="text-xs text-teal-700 font-black uppercase tracking-wider mb-1">NORTE</p>
                          <p className="font-mono font-black text-teal-800 text-lg">{ficha.coordenada_norte || '—'}</p>
                        </div>
                      </div>
                    </SectionCard>

                    {ficha.observaciones && (
                      <SectionCard icon={<Info size={18} />} title="Observaciones" color="slate">
                        <p className="text-slate-700 whitespace-pre-line">{ficha.observaciones}</p>
                      </SectionCard>
                    )}

                    <p className="text-xs text-slate-400 text-right">
                      Última actualización: {formatDateTime(ficha.actualizado_en)}
                    </p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
                    <FileText size={40} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-bold text-slate-500">Sin ficha registrada</p>
                    <p className="text-sm text-slate-400 mt-1">
                      Haga clic en "Crear Ficha" para agregar la información de esta empresa
                    </p>
                  </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <h3 className="font-black text-slate-700 flex items-center gap-2">
                      <ImageIcon size={18} className="text-purple-500" />
                      Imágenes de Inspección
                      <span className="bg-purple-100 text-purple-700 text-xs font-black px-2 py-0.5 rounded-full">
                        {ficha?.imagenes?.length || 0}
                      </span>
                    </h3>
                    <button
                      onClick={() => setAddingImg(true)}
                      className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-3 py-2 rounded-xl transition"
                    >
                      <Plus size={14} /> Agregar Imagen
                    </button>
                  </div>

                  {addingImg && (
                    <div className="p-4 bg-purple-50 border-b border-purple-200">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="label-field">Título</label>
                          <input
                            type="text"
                            className="inp"
                            value={imgForm.titulo}
                            onChange={e => setImgForm(p => ({ ...p, titulo: e.target.value }))}
                            placeholder="Ej. Inspección de equipos..."
                          />
                        </div>
                        <div>
                          <label className="label-field">Fecha de Inspección *</label>
                          <input
                            type="date"
                            required
                            className="inp"
                            value={imgForm.fecha_inspeccion}
                            onChange={e => setImgForm(p => ({ ...p, fecha_inspeccion: e.target.value }))}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="label-field">Descripción</label>
                          <input
                            type="text"
                            className="inp"
                            value={imgForm.descripcion}
                            onChange={e => setImgForm(p => ({ ...p, descripcion: e.target.value }))}
                            placeholder="Observaciones sobre la imagen..."
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="label-field">Imagen *</label>
                          <ImageUploadBox
                            id="img-inspeccion"
                            value={imgForm.imagen_base64}
                            onChange={value => setImgForm(p => ({ ...p, imagen_base64: value }))}
                            accent="purple"
                            previewClassName="max-h-36 rounded-lg object-contain mx-auto"
                          />
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end mt-4">
                        <button
                          onClick={() => {
                            setAddingImg(false);
                            setImgForm(EMPTY_IMG_FORM);
                          }}
                          className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm transition"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleSaveImg}
                          disabled={savingImg}
                          className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-sm transition flex items-center gap-2"
                        >
                          {savingImg ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Save size={14} />
                          )}
                          Guardar Imagen
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="p-4">
                    {!ficha?.imagenes || ficha.imagenes.length === 0 ? (
                      <div className="text-center py-8 text-slate-400">
                        <ImageIcon size={32} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm">Sin imágenes registradas</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {ficha.imagenes.map(img => (
                          <div key={img.id} className="group relative bg-slate-100 rounded-xl overflow-hidden border border-slate-200 aspect-square">
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center">
                              <Calendar size={20} className="text-slate-400 mb-1" />
                              <p className="text-xs font-bold text-slate-600 truncate w-full text-center">
                                {img.titulo || 'Inspección'}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-1">{formatDate(img.fecha_inspeccion)}</p>
                            </div>
                            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={() => openZoom(img.id)}
                                className="p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition"
                                title="Ver imagen"
                              >
                                <ZoomIn size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteImg(img.id)}
                                className="p-2 bg-red-500/80 hover:bg-red-500 rounded-full text-white transition"
                                title="Eliminar"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {ficha?.imagenes && ficha.imagenes.length > 0 && (
                    <div className="px-4 pb-4">
                      <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
                        <Calendar size={12} /> Fechas de Inspecciones Realizadas
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {ficha.imagenes.map(img => (
                          <div key={img.id} className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-lg px-3 py-1.5">
                            <Calendar size={12} className="text-purple-500" />
                            <span className="text-xs font-bold text-purple-800">{formatDate(img.fecha_inspeccion)}</span>
                            {img.titulo && <span className="text-xs text-purple-600">— {img.titulo}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {printMode && ficha && selected && (
        <FichaPrintModal ficha={ficha} empresa={selected} onClose={() => setPrintMode(false)} />
      )}

      {zoomImg && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setZoomImg(null)}>
          <div className="relative max-w-4xl w-full" onClick={e => e.stopPropagation()}>
            <button onClick={() => setZoomImg(null)} className="absolute -top-10 right-0 text-white hover:text-slate-300 transition">
              <X size={28} />
            </button>
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                <ImageIcon size={18} className="text-purple-500" />
                <div>
                  <p className="font-bold text-slate-800">{zoomImg.titulo || 'Imagen de Inspección'}</p>
                  {zoomImg.fecha_inspeccion && (
                    <p className="text-xs text-slate-500">
                      <Calendar size={10} className="inline mr-1" />
                      {formatDate(zoomImg.fecha_inspeccion)}
                    </p>
                  )}
                </div>
              </div>
              <img src={zoomImg.imagen_base64} alt={zoomImg.titulo} className="w-full max-h-[70vh] object-contain" />
              {zoomImg.descripcion && (
                <div className="p-4 bg-slate-50 border-t border-slate-200">
                  <p className="text-sm text-slate-600">{zoomImg.descripcion}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
