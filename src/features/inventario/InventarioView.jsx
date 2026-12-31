import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Package } from 'lucide-react';
import { apiPost } from '../../services/api.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function InventarioView({ db, currentUser, refreshSlices, showToast }) {
  const [formData, setFormData] = useState({
    insumo_id: '',
    sector_destino_id: '',
    tipo: 'ENTRADA',
    cantidad: '',
  });

  const handleMovimiento = async (e) => {
    e.preventDefault();
    const insumoId = parseInt(formData.insumo_id, 10);
    const cantidad = parseFloat(formData.cantidad);
    const insumo = db.catalogo_insumos.find(i => i.id === insumoId);

    if (!insumo) return;
    if (formData.tipo === 'SALIDA' && Number(insumo.stock_actual || 0) < cantidad) {
      showToast('Stock insuficiente para esta salida.', 'error');
      return;
    }

    try {
      const data = await apiPost('/movimientos', {
        insumo_id: insumoId,
        sector_destino_id: parseInt(formData.sector_destino_id, 10) || 1,
        tipo_movimiento: formData.tipo,
        cantidad,
        usuario_registro_id: currentUser.id,
      });

      if (data.success) {
        await refreshSlices(['catalogo_insumos', 'movimientos_insumos', 'log_auditoria']);
        setFormData({ insumo_id: '', sector_destino_id: '', tipo: 'ENTRADA', cantidad: '' });
        showToast('Movimiento registrado con éxito', 'success');
      } else {
        showToast('Error: ' + data.error, 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200 col-span-1 h-fit">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <ArrowUpRight size={20} className="text-blue-500" /> Registrar Movimiento
        </h3>
        <form onSubmit={handleMovimiento} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Insumo</label>
            <select
              required
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.insumo_id}
              onChange={e => setFormData({ ...formData, insumo_id: e.target.value })}
            >
              <option value="">Seleccione insumo...</option>
              {db.catalogo_insumos.map(i => (
                <option key={i.id} value={i.id}>
                  {i.codigo} - {i.descripcion} ({Number(i.stock_actual || 0)} {i.unidad_medida})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sector Destino</label>
            <select
              className="w-full border rounded p-2 text-sm bg-slate-50"
              value={formData.sector_destino_id}
              onChange={e => setFormData({ ...formData, sector_destino_id: e.target.value })}
            >
              <option value="">Sector principal (por defecto)</option>
              {db.sectores.map(s => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tipo</label>
              <select
                className="w-full border rounded p-2 text-sm bg-slate-50 font-bold"
                value={formData.tipo}
                onChange={e => setFormData({ ...formData, tipo: e.target.value })}
              >
                <option value="ENTRADA" className="text-emerald-600">ENTRADA (+)</option>
                <option value="SALIDA" className="text-red-600">SALIDA (-)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cantidad</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                className="w-full border rounded p-2 text-right font-bold text-slate-800"
                value={formData.cantidad}
                onChange={e => setFormData({ ...formData, cantidad: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>
          <button
            type="submit"
            className={`w-full font-bold py-3 rounded-lg transition text-white ${
              formData.tipo === 'ENTRADA' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            Registrar {formData.tipo}
          </button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 col-span-1 xl:col-span-2 flex flex-col gap-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2 flex items-center gap-2">
            <Package size={20} /> Catálogo de Insumos
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {db.catalogo_insumos.map(insumo => (
              <div key={insumo.id} className="border border-slate-200 p-4 rounded-lg bg-slate-50 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-mono">{insumo.codigo}</p>
                  <p className="font-bold text-slate-800 text-sm leading-tight">{insumo.descripcion}</p>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-200 flex justify-between items-end">
                  <span className="text-xs text-slate-500 uppercase">{insumo.unidad_medida}</span>
                  <span className="text-2xl font-black text-blue-600">{Number(insumo.stock_actual || 0)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Últimos Movimientos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-2">Fecha</th>
                  <th className="p-2">Insumo</th>
                  <th className="p-2">Sector</th>
                  <th className="p-2">Tipo</th>
                  <th className="p-2 text-right">Cant.</th>
                </tr>
              </thead>
              <tbody>
                {db.movimientos_insumos.slice(0, 10).map(mov => (
                  <tr key={mov.id} className="border-b hover:bg-slate-50">
                    <td className="p-2 text-xs text-slate-500">{formatDateTime(mov.fecha_operacion_real || mov.fecha_registro_sistema)}</td>
                    <td className="p-2 font-medium">
                      {mov.insumo_nombre || db.catalogo_insumos.find(i => i.id === mov.insumo_id)?.descripcion || '—'}
                    </td>
                    <td className="p-2 text-xs text-slate-500">{mov.sector_nombre || '—'}</td>
                    <td className="p-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          mov.tipo_movimiento === 'ENTRADA'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {mov.tipo_movimiento === 'ENTRADA' ? (
                          <ArrowDownRight size={12} className="inline mr-1" />
                        ) : (
                          <ArrowUpRight size={12} className="inline mr-1" />
                        )}
                        {mov.tipo_movimiento}
                      </span>
                    </td>
                    <td className="p-2 text-right font-mono font-bold">{mov.cantidad}</td>
                  </tr>
                ))}
                {db.movimientos_insumos.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-4 text-center text-slate-400">No hay movimientos registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
