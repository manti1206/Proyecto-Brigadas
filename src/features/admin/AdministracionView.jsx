import React, { useState } from 'react';
import { Building2, MapPin, Users, ClipboardCheck, GitBranch, Plus, Edit, Trash2, X } from 'lucide-react';
import { apiPost, apiPut, apiDelete } from '../../services/api.js';
import CrudTable from './CrudTable.jsx';
import AdminModal from './AdminModal.jsx';

const AREA_COLORS = [
  { bg: 'bg-blue-50', border: 'border-blue-300', header: 'bg-blue-600', badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
  { bg: 'bg-emerald-50', border: 'border-emerald-300', header: 'bg-emerald-600', badge: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  { bg: 'bg-amber-50', border: 'border-amber-300', header: 'bg-amber-600', badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  { bg: 'bg-purple-50', border: 'border-purple-300', header: 'bg-purple-600', badge: 'bg-purple-100 text-purple-800', dot: 'bg-purple-500' },
  { bg: 'bg-rose-50', border: 'border-rose-300', header: 'bg-rose-600', badge: 'bg-rose-100 text-rose-800', dot: 'bg-rose-500' },
  { bg: 'bg-cyan-50', border: 'border-cyan-300', header: 'bg-cyan-600', badge: 'bg-cyan-100 text-cyan-800', dot: 'bg-cyan-500' },
  { bg: 'bg-orange-50', border: 'border-orange-300', header: 'bg-orange-600', badge: 'bg-orange-100 text-orange-800', dot: 'bg-orange-500' },
  { bg: 'bg-teal-50', border: 'border-teal-300', header: 'bg-teal-600', badge: 'bg-teal-100 text-teal-800', dot: 'bg-teal-500' },
];

function SubTabBtn({ id, activeTab, label, icon, onSelect }) {
  return (
    <button
      onClick={() => onSelect(id)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
        activeTab === id ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:bg-slate-100'
      }`}
    >
      {icon}{label}
    </button>
  );
}

export default function AdministracionView({ db, refreshSlices, showToast }) {
  const [subTab, setSubTab] = useState('mapa');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const reload = () => refreshSlices(['areas', 'sectores', 'controladores_campo', 'plantas']);

  const handleSave = async (type, data, editId) => {
    setSaving(true);
    try {
      const json = editId
        ? await apiPut(`/${type}/${editId}`, data)
        : await apiPost(`/${type}`, data);
      if (json.success) {
        await reload();
        setModal(null);
        showToast?.(editId ? 'Registro actualizado' : 'Registro creado', 'success');
      } else {
        showToast?.('Error: ' + json.error, 'error');
      }
    } catch {
      showToast?.('Error de conexión', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    const { type, id } = confirmDelete;
    try {
      const json = await apiDelete(`/${type}/${id}`);
      if (json.success) {
        await reload();
        showToast?.('Eliminado correctamente', 'success');
      } else {
        showToast?.('Error: ' + json.error, 'error');
      }
    } catch {
      showToast?.('Error de conexión', 'error');
    } finally {
      setSaving(false);
      setConfirmDelete(null);
    }
  };

  const modalKey = modal ? `${modal.type}-${modal.mode}-${modal.id ?? 'new'}` : 'closed';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
          <Building2 className="text-amber-500" size={26} />Administración
        </h2>
        <p className="text-slate-500 text-sm mt-1">Gestiona áreas, sectores, controladores de campo y plantas</p>
      </div>

      <div className="flex gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5 w-fit flex-wrap">
        <SubTabBtn id="mapa" activeTab={subTab} onSelect={setSubTab} label="Vista General" icon={<GitBranch size={15} />} />
        <SubTabBtn id="areas" activeTab={subTab} onSelect={setSubTab} label="Áreas" icon={<MapPin size={15} />} />
        <SubTabBtn id="sectores" activeTab={subTab} onSelect={setSubTab} label="Sectores" icon={<ClipboardCheck size={15} />} />
        <SubTabBtn id="controladores" activeTab={subTab} onSelect={setSubTab} label="Controladores" icon={<Users size={15} />} />
        <SubTabBtn id="plantas" activeTab={subTab} onSelect={setSubTab} label="Plantas" icon={<Building2 size={15} />} />
      </div>

      {subTab === 'mapa' && (
        <div className="space-y-5">
          <p className="text-xs text-slate-400 uppercase font-bold tracking-widest">Organigrama de Conexiones</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {db.areas.map((area, aIdx) => {
              const color = AREA_COLORS[aIdx % AREA_COLORS.length];
              const sectoresDeArea = db.sectores.filter(s => s.area_id === area.id);
              const controladoresDeArea = db.controladores_campo.filter(c => c.area_id === area.id);
              return (
                <div key={area.id} className={`rounded-2xl border-2 ${color.border} ${color.bg} overflow-hidden shadow-sm`}>
                  <div className={`${color.header} text-white px-4 py-3 flex items-center justify-between`}>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} />
                      <span className="font-black text-sm tracking-wide">{area.nombre}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setModal({ type: 'areas', mode: 'edit', data: { nombre: area.nombre }, id: area.id })}
                        className="p-1 rounded hover:bg-white/20 transition"
                        title="Editar área"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => setConfirmDelete({ type: 'areas', id: area.id, nombre: area.nombre })}
                        className="p-1 rounded hover:bg-white/20 transition"
                        title="Eliminar área"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 mb-2 tracking-widest flex items-center gap-1">
                        <ClipboardCheck size={11} /> Puntos de Control ({sectoresDeArea.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {sectoresDeArea.length === 0 && (
                          <span className="text-xs text-slate-400 italic">Sin sectores asignados</span>
                        )}
                        {sectoresDeArea.map(s => (
                          <span key={s.id} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${color.badge}`}>
                            {s.nombre}
                            <button
                              onClick={() =>
                                setModal({
                                  type: 'sectores',
                                  mode: 'edit',
                                  data: { nombre: s.nombre, codigo: s.codigo || '', area_id: s.area_id },
                                  id: s.id,
                                })
                              }
                              className="ml-0.5 hover:opacity-70"
                              title="Editar"
                            >
                              <Edit size={10} />
                            </button>
                            <button
                              onClick={() => setConfirmDelete({ type: 'sectores', id: s.id, nombre: s.nombre })}
                              className="hover:opacity-70"
                              title="Eliminar"
                            >
                              <X size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 mb-2 tracking-widest flex items-center gap-1">
                        <Users size={11} /> Controladores de Campo ({controladoresDeArea.length})
                      </p>
                      <div className="space-y-1.5">
                        {controladoresDeArea.length === 0 && (
                          <span className="text-xs text-slate-400 italic">Sin controladores asignados</span>
                        )}
                        {controladoresDeArea.map(c => (
                          <div key={c.id} className="flex items-center justify-between bg-white/70 rounded-lg px-3 py-2 shadow-sm border border-white">
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${color.dot}`} />
                              <div>
                                <p className="text-xs font-bold text-slate-800">{c.nombre}</p>
                                <p className="text-[10px] text-slate-500">C.I: {c.cedula}</p>
                              </div>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() =>
                                  setModal({
                                    type: 'controladores',
                                    mode: 'edit',
                                    data: { nombre: c.nombre, cedula: c.cedula, area_id: c.area_id },
                                    id: c.id,
                                  })
                                }
                                className="p-1 rounded hover:bg-slate-100 text-slate-500 transition"
                                title="Editar"
                              >
                                <Edit size={12} />
                              </button>
                              <button
                                onClick={() => setConfirmDelete({ type: 'controladores', id: c.id, nombre: c.nombre })}
                                className="p-1 rounded hover:bg-red-50 text-red-400 transition"
                                title="Eliminar"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-200">
            <button
              onClick={() => setModal({ type: 'areas', mode: 'create', data: { nombre: '' } })}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-amber-400 rounded-lg font-semibold text-sm hover:bg-slate-700 transition"
            >
              <Plus size={15} />Nueva Área
            </button>
            <button
              onClick={() => setModal({ type: 'sectores', mode: 'create', data: { nombre: '', codigo: '', area_id: db.areas[0]?.id || '' } })}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700 transition"
            >
              <Plus size={15} />Nuevo Sector
            </button>
            <button
              onClick={() => setModal({ type: 'controladores', mode: 'create', data: { nombre: '', cedula: '', area_id: db.areas[0]?.id || '' } })}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold text-sm hover:bg-emerald-700 transition"
            >
              <Plus size={15} />Nuevo Controlador
            </button>
          </div>
        </div>
      )}

      {subTab === 'areas' && (
        <CrudTable
          title="Áreas"
          icon={<MapPin size={18} className="text-amber-500" />}
          data={db.areas}
          columns={[{ label: 'ID', key: 'id' }, { label: 'Nombre', key: 'nombre' }]}
          onAdd={() => setModal({ type: 'areas', mode: 'create', data: { nombre: '' } })}
          onEdit={row => setModal({ type: 'areas', mode: 'edit', data: { nombre: row.nombre }, id: row.id })}
          onDelete={row => setConfirmDelete({ type: 'areas', id: row.id, nombre: row.nombre })}
          addLabel="Nueva Área"
        />
      )}

      {subTab === 'sectores' && (
        <CrudTable
          title="Sectores / Puntos de Control"
          icon={<ClipboardCheck size={18} className="text-indigo-500" />}
          data={db.sectores.map(s => ({ ...s, area_nombre: db.areas.find(a => a.id === s.area_id)?.nombre || '—' }))}
          columns={[
            { label: 'ID', key: 'id' },
            { label: 'Código', key: 'codigo' },
            { label: 'Nombre', key: 'nombre' },
            { label: 'Área', key: 'area_nombre' },
          ]}
          onAdd={() => setModal({ type: 'sectores', mode: 'create', data: { nombre: '', codigo: '', area_id: db.areas[0]?.id || '' } })}
          onEdit={row => setModal({ type: 'sectores', mode: 'edit', data: { nombre: row.nombre, codigo: row.codigo || '', area_id: row.area_id }, id: row.id })}
          onDelete={row => setConfirmDelete({ type: 'sectores', id: row.id, nombre: row.nombre })}
          addLabel="Nuevo Sector"
        />
      )}

      {subTab === 'controladores' && (
        <CrudTable
          title="Controladores de Campo"
          icon={<Users size={18} className="text-emerald-500" />}
          data={db.controladores_campo.map(c => ({ ...c, area_nombre: db.areas.find(a => a.id === c.area_id)?.nombre || '—' }))}
          columns={[
            { label: 'ID', key: 'id' },
            { label: 'Nombre', key: 'nombre' },
            { label: 'C.I.', key: 'cedula' },
            { label: 'Área', key: 'area_nombre' },
          ]}
          onAdd={() => setModal({ type: 'controladores', mode: 'create', data: { nombre: '', cedula: '', area_id: db.areas[0]?.id || '' } })}
          onEdit={row => setModal({ type: 'controladores', mode: 'edit', data: { nombre: row.nombre, cedula: row.cedula, area_id: row.area_id }, id: row.id })}
          onDelete={row => setConfirmDelete({ type: 'controladores', id: row.id, nombre: row.nombre })}
          addLabel="Nuevo Controlador"
        />
      )}

      {subTab === 'plantas' && (
        <CrudTable
          title="Plantas de Procesamiento"
          icon={<Building2 size={18} className="text-emerald-500" />}
          data={db.plantas}
          columns={[
            { label: 'ID', key: 'id' },
            { label: 'Nombre', key: 'nombre' },
            { label: 'RIF', key: 'rif' },
            { label: 'Responsable', key: 'responsable_nombre' },
          ]}
          onAdd={() => setModal({ type: 'plantas', mode: 'create', data: { nombre: '', rif: '', responsable_nombre: '', responsable_cedula: '' } })}
          onEdit={row => setModal({ type: 'plantas', mode: 'edit', data: { ...row }, id: row.id })}
          onDelete={row => setConfirmDelete({ type: 'plantas', id: row.id, nombre: row.nombre })}
          addLabel="Nueva Planta"
        />
      )}

      {modal && (
        <AdminModal
          key={modalKey}
          modal={modal}
          onClose={() => setModal(null)}
          db={db}
          saving={saving}
          onSave={handleSave}
        />
      )}

      {confirmDelete && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-full"><Trash2 size={20} className="text-red-600" /></div>
              <div>
                <p className="font-bold text-slate-800">¿Eliminar registro?</p>
                <p className="text-sm text-slate-500">"{confirmDelete.nombre}"</p>
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Esta acción realiza un soft delete. El registro no aparecerá en la interfaz pero se conserva en la base de datos.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold text-sm hover:bg-slate-200 transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition disabled:opacity-50"
              >
                {saving ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
