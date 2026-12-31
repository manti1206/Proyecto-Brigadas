import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { formatDateTime, safeFormatJson } from '../../utils/formatters.js';

function getActionColor(accion) {
  if (accion === 'INSERT') return 'bg-emerald-100 text-emerald-800';
  if (accion === 'UPDATE') return 'bg-amber-100 text-amber-800';
  if (accion === 'DELETE' || accion === 'SOFT_DELETE') return 'bg-red-100 text-red-800';
  return 'bg-slate-200 text-slate-800';
}

export default function AuditoriaView({ db }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <ShieldCheck className="text-indigo-500" /> Log de Auditoría
        </h3>
        <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full">
          {db.log_auditoria.length} registros
        </span>
      </div>
      <p className="text-sm text-slate-500 mb-4">Trazabilidad global de todas las acciones críticas del sistema.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-900 text-slate-200">
            <tr>
              <th className="p-3">Fecha y Hora</th>
              <th className="p-3">Módulo / Tabla</th>
              <th className="p-3">Acción</th>
              <th className="p-3">Usuario</th>
              <th className="p-3 w-1/4">Valores Anteriores</th>
              <th className="p-3 w-1/4">Valores Nuevos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {db.log_auditoria.map(log => (
              <tr key={log.id} className="hover:bg-slate-50 transition">
                <td className="p-3 text-slate-500 whitespace-nowrap">{formatDateTime(log.fecha_accion)}</td>
                <td className="p-3">
                  <span className="font-bold text-indigo-700">{log.nombre_tabla}</span>
                  <br />
                  <span className="text-slate-400">ID #{log.registro_id}</span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-1 rounded font-black uppercase text-[10px] ${getActionColor(log.accion)}`}>
                    {log.accion}
                  </span>
                </td>
                <td className="p-3 font-bold text-slate-700">{log.usuario_nombre || `ID: ${log.usuario_id}`}</td>
                <td className="p-3">
                  <pre className="bg-slate-100 p-1 rounded text-[10px] overflow-auto max-h-20 whitespace-pre-wrap">
                    {safeFormatJson(log.valores_anteriores)}
                  </pre>
                </td>
                <td className="p-3">
                  <pre className="bg-emerald-50 p-1 rounded text-[10px] overflow-auto max-h-20 whitespace-pre-wrap">
                    {safeFormatJson(log.valores_nuevos)}
                  </pre>
                </td>
              </tr>
            ))}
            {db.log_auditoria.length === 0 && (
              <tr>
                <td colSpan="6" className="p-8 text-center">
                  <ShieldCheck size={32} className="mx-auto text-slate-300 mb-2" />
                  <p className="text-slate-400 font-medium">Sin actividad aún.</p>
                  <p className="text-slate-400 text-xs mt-1">
                    Los logs aparecerán aquí automáticamente cuando se registre, edite o anule cualquier dato en el sistema.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
