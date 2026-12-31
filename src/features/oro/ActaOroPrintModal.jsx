import React from 'react';
import { Printer } from 'lucide-react';
import { formatDate, formatTime } from '../../utils/formatters.js';

export default function ActaOroPrintModal({ record, onClose }) {
  const fechaBase = record.fecha_operacion_real || record.fecha_recepcion;

  return (
    <div className="fixed inset-0 bg-slate-900/80 z-50 print:static print:bg-white print:block overflow-y-auto p-4 sm:p-8">
      <div className="bg-white p-4 sm:p-6 max-w-4xl w-full mx-auto print:p-4 print:max-w-none print:shadow-none rounded-xl shadow-2xl my-auto">
        <div className="flex justify-between print:hidden mb-6 border-b pb-4">
          <h2 className="text-2xl font-black text-slate-800">Acta: {record.numero_acta}</h2>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="bg-amber-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-amber-600 transition"
            >
              <Printer size={16} /> Imprimir / PDF
            </button>
            <button
              onClick={onClose}
              className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg hover:bg-slate-300 transition"
            >
              Cerrar
            </button>
          </div>
        </div>

        {/* FORMATO OFICIAL CVM (CÓDIGO: CVM-GGP-GPM-F-AR-01) */}
        <div className="p-8 font-sans text-black text-[13px] leading-relaxed max-w-4xl mx-auto bg-white" style={{ fontFamily: 'Arial, sans-serif' }}>
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-8 bg-slate-200 flex items-center justify-center text-[10px] border border-slate-300">BANDERA</div>
              <div className="flex flex-col text-[10px] leading-tight font-bold">
                <span>REPÚBLICA BOLIVARIANA DE</span>
                <span>VENEZUELA</span>
              </div>
            </div>
            <div className="flex flex-col items-end text-right">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white text-[10px] font-black italic">CVM</div>
                <div className="flex flex-col text-[10px] leading-tight font-black">
                  <span>CORPORACIÓN</span>
                  <span>VENEZOLANA DE MINERÍA</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mb-8">
            <p className="font-bold text-sm mb-4">Nº {record.numero_acta}.</p>
            <h1 className="text-lg font-bold tracking-widest">ACTA DE RECEPCION DE ORO</h1>
          </div>

          <div className="border border-black p-4 mb-6 text-justify">
            Hoy <span className="font-bold border-b border-black px-1 mx-1">{formatDate(fechaBase, { day: '2-digit', month: 'long', year: 'numeric' })}</span>
            a las <span className="font-bold border-b border-black px-1 mx-1">{formatTime(fechaBase)}</span>
            se reunieron en <span className="font-bold border-b border-black px-1 mx-1">{record.sector_nombre || '_______________________'}</span>, punto de control perteneciente al sector <span className="font-bold border-b border-black px-1 mx-1">{record.sector_principal || '_______________________'}</span>,
            el funcionario <span className="font-bold border-b border-black px-1 mx-1">{record.controlador_nombre || '_______________________'}</span>
            cédula de identidad Nº <span className="font-bold border-b border-black px-1 mx-1">{record.controlador_cedula || '_______________________'}</span>
            y el ciudadano <span className="font-bold border-b border-black px-1 mx-1">{record.empresa_resp_nombre || record.unidad_representante || record.unidad_nombre || '_______________________'}</span>
            cédula de identidad Nº <span className="font-bold border-b border-black px-1 mx-1">{record.empresa_resp_cedula || record.unidad_identificacion || '_______________________'}</span>,
            representante de la empresa <span className="font-bold border-b border-black px-1 mx-1">{record.empresa_nombre || '_______________________'}</span>
            número de Rif <span className="font-bold border-b border-black px-1 mx-1">{record.empresa_rif || '_______________________'}</span>,
            con el objeto de dejar constancia de la recepción de pieza de oro, con la finalidad de realizar los procesos de fundición y posterior entrega a la Oficina Nacional del Tesoro; tales como se detallan a continuación:
          </div>

          <table className="w-full border-collapse border border-black text-xs mb-0">
            <thead>
              <tr className="bg-white">
                <th className="border border-black p-2 text-center w-12">ÍTEM</th>
                <th className="border border-black p-2 text-center">CANT. PIEZAS</th>
                <th className="border border-black p-2 text-center uppercase">Peso Bruto<br />(GR)</th>
                <th className="border border-black p-2 text-center uppercase">Tipo de Ley</th>
                <th className="border border-black p-2 text-center uppercase">Peso Fino<br />(GR)</th>
                <th className="border border-black p-2 text-center">OBSERVACIONES<br />CONCEPTO</th>
              </tr>
            </thead>
            <tbody>
              {(record.detalles && record.detalles.length > 0) ? (
                record.detalles.map((det, idx) => (
                  <tr key={det.id || idx}>
                    <td className="border border-black p-3 text-center">{det.item_numero || idx + 1}</td>
                    <td className="border border-black p-3 text-center font-bold uppercase">{det.cantidad_piezas || '1'}</td>
                    <td className="border border-black p-3 text-center font-bold">{det.peso_bruto ? Number(det.peso_bruto).toFixed(2) : '0.00'}</td>
                    <td className="border border-black p-3 text-center">{det.tipo_ley || ''}</td>
                    <td className="border border-black p-3 text-center">{det.peso_fino ? Number(det.peso_fino).toFixed(2) : ''}</td>
                    <td className="border border-black p-3 text-center text-[10px] uppercase font-bold">{det.observaciones_concepto || ''}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="border border-black p-3 text-center">1</td>
                  <td className="border border-black p-3 text-center">1 PIEZA</td>
                  <td className="border border-black p-3 text-center font-bold">{Number(record.cantidad_gramos).toFixed(2)}</td>
                  <td className="border border-black p-3 text-center">{record.tipo_ley || ''}</td>
                  <td className="border border-black p-3 text-center">{record.peso_fino ? Number(record.peso_fino).toFixed(2) : ''}</td>
                  <td className="border border-black p-3 text-center text-[10px] uppercase font-bold">{record.observaciones_concepto || ''}</td>
                </tr>
              )}
              {(!record.detalles || record.detalles.length < 2) && (
                <tr><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td></tr>
              )}
              {(!record.detalles || record.detalles.length < 3) && (
                <tr><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td><td className="border border-black p-3"></td></tr>
              )}
              <tr className="font-bold bg-slate-50">
                <td colSpan="2" className="border border-black p-2 uppercase text-right">Peso Total Bruto (g)</td>
                <td className="border border-black p-2 text-center text-base underline decoration-double font-black">
                  {record.detalles && record.detalles.length > 0
                    ? record.detalles.reduce((acc, d) => acc + Number(d.peso_bruto || 0), 0).toFixed(2)
                    : Number(record.cantidad_gramos).toFixed(2)}
                </td>
                <td className="border border-black p-2 uppercase text-right text-[9px]">Uso Interno</td>
                <td className="border border-black p-2 text-center text-slate-400">
                  {record.detalles && record.detalles.length > 0
                    ? record.detalles.reduce((acc, d) => acc + Number(d.peso_fino || 0), 0).toFixed(2)
                    : (record.peso_fino ? Number(record.peso_fino).toFixed(2) : '')}
                </td>
                <td className="border border-black p-2"></td>
              </tr>
            </tbody>
          </table>

          <div className="border border-black border-top-0 min-h-[100px] p-2 text-xs mb-12">
            <p className="font-bold uppercase mb-2">Observaciones:</p>
            <div className="pl-2 whitespace-pre-wrap">{record.observaciones_acta || ''}</div>
          </div>

          <div className="grid grid-cols-2 gap-20 text-xs mt-16 px-4">
            <div className="flex flex-col gap-1">
              <p className="font-bold uppercase mb-6">Representante de la CVM</p>
              <div className="border-b border-black h-10 mb-1"></div>
              <p className="font-bold uppercase text-[11px]">{record.controlador_nombre || '_______________________________'}</p>
              <p className="font-bold uppercase mt-2 text-[11px]">Nº C.I: {record.controlador_cedula || '_______________'}</p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-bold uppercase mb-6">{record.empresa_nombre || 'Alianza'}</p>
              <div className="border-b border-black h-10 mb-1"></div>
              <p className="font-bold uppercase text-[11px]">{record.empresa_resp_nombre || record.unidad_representante || '_______________________________'}</p>
              <p className="font-bold uppercase mt-2 text-[11px]">Nº C.I: {record.empresa_resp_cedula || record.unidad_identificacion || '_______________'}</p>
            </div>
          </div>

          <div className="flex flex-col items-center mt-12 mb-8">
            <p className="font-bold uppercase text-[11px]">Sello</p>
          </div>

          <div className="text-[10px] font-bold mt-20">
            CVM-GGP-GPM-F-AR-01
          </div>
        </div>
      </div>
    </div>
  );
}
