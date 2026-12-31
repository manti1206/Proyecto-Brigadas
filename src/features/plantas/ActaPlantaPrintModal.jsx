import React from 'react';
import { Printer } from 'lucide-react';
import { formatDate } from '../../utils/formatters.js';

export default function ActaPlantaPrintModal({ record, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/80 z-50 print:static print:bg-white print:block overflow-y-auto p-4 sm:p-8">
      <div className="bg-white p-4 sm:p-6 max-w-4xl w-full mx-auto print:p-4 print:max-w-none print:shadow-none rounded-xl shadow-2xl my-auto">
        <div className="flex justify-between print:hidden mb-6 border-b pb-4">
          <h2 className="text-2xl font-black text-slate-800">Acta Planta: {record.numero_acta}</h2>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-600 transition"
            >
              <Printer size={16} /> Imprimir
            </button>
            <button
              onClick={onClose}
              className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg hover:bg-slate-300 transition"
            >
              Cerrar
            </button>
          </div>
        </div>

        <div className="p-8 font-sans text-black text-[13px] leading-relaxed max-w-4xl mx-auto bg-white">
          <div className="text-center mb-8">
            <h1 className="text-lg font-bold tracking-widest">ACTA DE RECEPCION DE ORO - PLANTA</h1>
            <p className="font-bold text-sm">Nº {record.numero_acta}</p>
          </div>
          <div className="border border-black p-4 mb-6 text-justify">
            Hoy <span className="font-bold border-b border-black px-1 mx-1">{formatDate(record.fecha_operacion_real || record.fecha_registro_sistema)}</span>
            se hace entrega de material aurífero por parte de la planta <span className="font-bold border-b border-black px-1 mx-1">{record.planta_nombre || '_______________________'}</span>,
            RIF <span className="font-bold border-b border-black px-1 mx-1">{record.planta_rif || '_______________________'}</span>,
            bajo la supervisión del funcionario <span className="font-bold border-b border-black px-1 mx-1">{record.controlador_nombre || '_______________________'}</span>.
          </div>
          <table className="w-full border-collapse border border-black text-xs">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-black p-2">ÍTEM</th>
                <th className="border border-black p-2">CANT. PIEZAS</th>
                <th className="border border-black p-2">PESO BRUTO (GR)</th>
                <th className="border border-black p-2">LEY</th>
                <th className="border border-black p-2">CONCEPTO</th>
              </tr>
            </thead>
            <tbody>
              {record.detalles?.map((det, i) => (
                <tr key={det.id || i}>
                  <td className="border border-black p-2 text-center">{i + 1}</td>
                  <td className="border border-black p-2 text-center">{det.cantidad_piezas}</td>
                  <td className="border border-black p-2 text-center font-bold">{det.peso_bruto}</td>
                  <td className="border border-black p-2 text-center">{det.tipo_ley || 'N/A'}</td>
                  <td className="border border-black p-2 uppercase">{det.observaciones_concepto}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-20 grid grid-cols-2 gap-20 text-center">
            <div>
              <div className="border-t border-black pt-2 font-bold uppercase">Representante Planta</div>
              <p>{record.planta_resp_nombre}</p>
              <p className="text-[10px]">C.I: {record.planta_resp_cedula}</p>
            </div>
            <div>
              <div className="border-t border-black pt-2 font-bold uppercase">Funcionario CVM</div>
              <p>{record.controlador_nombre}</p>
              <p className="text-[10px]">C.I: {record.controlador_cedula}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
