import React from 'react';
import { Printer, X } from 'lucide-react';
import { formatDate, formatNumber } from '../../utils/formatters.js';

const thStyle = {
  border: '1px solid #ccc',
  padding: '6px 10px',
  fontWeight: 700,
  fontSize: '11px',
  textAlign: 'left',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const tdStyle = {
  border: '1px solid #ccc',
  padding: '6px 10px',
  fontSize: '11px',
};

function PrintSection({ title, children }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ background: '#1e293b', color: '#fff', padding: '4px 10px', fontWeight: 800, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function PrintRow({ label, value, highlight }) {
  return (
    <tr>
      <td style={{ border: '1px solid #ddd', padding: '5px 10px', fontWeight: 700, fontSize: '11px', width: '35%', background: '#f8f8f8', textTransform: 'uppercase', letterSpacing: '0.3px' }}>
        {label}
      </td>
      <td style={{ border: '1px solid #ddd', padding: '5px 10px', fontSize: '11px', fontWeight: highlight ? 800 : 400, color: highlight ? '#92400e' : '#000' }}>
        {value}
      </td>
    </tr>
  );
}

export default function FichaPrintModal({ ficha, empresa, onClose }) {
  const today = new Date().toLocaleDateString('es-VE', { day: '2-digit', month: 'long', year: 'numeric' });

  return (
    <div className="fixed inset-0 bg-black/70 z-50 overflow-auto p-4 print:p-0 print:bg-white print:fixed print:inset-0">
      <div className="flex justify-center gap-3 mb-4 print:hidden">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl transition shadow-lg"
        >
          <Printer size={18} /> Imprimir / Guardar PDF
        </button>
        <button
          onClick={onClose}
          className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-700 font-bold px-6 py-2.5 rounded-xl transition shadow-lg border border-slate-200"
        >
          <X size={18} /> Cerrar
        </button>
      </div>

      <div
        id="ficha-print"
        className="bg-white max-w-4xl mx-auto shadow-2xl print:shadow-none print:max-w-none"
        style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px', color: '#000' }}
      >
        <div style={{ borderBottom: '3px solid #000', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.3' }}>
            <span style={{ fontWeight: 900, fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>República Bolivariana de Venezuela</span>
            <span style={{ fontWeight: 900, fontSize: '10px', textTransform: 'uppercase' }}>Corporación Venezolana de Minería (C.V.M)</span>
            <span style={{ fontSize: '10px' }}>Gerencia General de Producción</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 900, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px', borderBottom: '2px solid #000', paddingBottom: '4px', marginBottom: '4px' }}>
              FICHA DE CARACTERIZACIÓN
            </div>
            <div style={{ fontSize: '10px', color: '#555' }}>CVM-GGP-FC-{String(ficha.id).padStart(4, '0')}</div>
          </div>
          <div style={{ textAlign: 'right', fontSize: '10px' }}>
            <div>Fecha: <strong>{today}</strong></div>
            <div>Área: <strong>{empresa.area_nombre}</strong></div>
            <div>Sector: <strong>{empresa.sector_nombre}</strong></div>
          </div>
        </div>

        <div style={{ padding: '20px 24px' }}>
          <PrintSection title="I. DATOS DE LA EMPRESA / ALIANZA">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <PrintRow label="Nombre / Razón Social" value={empresa.nombre} />
                <PrintRow label="R.I.F." value={empresa.rif} />
                <PrintRow label="Responsable" value={empresa.responsable_nombre} />
                <PrintRow label="Cédula del Responsable" value={empresa.responsable_cedula} />
                <PrintRow label="Sector / Punto de Control" value={empresa.sector_nombre} />
                <PrintRow label="Área" value={empresa.area_nombre} />
              </tbody>
            </table>
          </PrintSection>

          <PrintSection title="II. PLAN DE ARRIME">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <PrintRow label="Gramos Mensuales Estipulados" value={`${formatNumber(ficha.plan_arrime_monto)} g (gramos de oro)`} highlight />
                {ficha.plan_arrime_descripcion && (
                  <PrintRow label="Descripción / Concepto" value={ficha.plan_arrime_descripcion} />
                )}
              </tbody>
            </table>
          </PrintSection>

          <PrintSection title="III. ESTADO DE DEUDAS">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <PrintRow label="Posee Deuda" value={ficha.tiene_deuda ? 'SÍ — DEUDA REGISTRADA' : 'No registra deudas'} />
                {ficha.tiene_deuda && (
                  <>
                    <PrintRow label="Monto Adeudado" value={`${formatNumber(ficha.deuda_monto)} g (gramos de oro)`} highlight />
                    {ficha.deuda_descripcion && <PrintRow label="Descripción de la Deuda" value={ficha.deuda_descripcion} />}
                  </>
                )}
              </tbody>
            </table>
          </PrintSection>

          <PrintSection title="IV. EQUIPOS DE MOLIENDA">
            {ficha.molinos && ficha.molinos.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ccc' }}>
                <thead>
                  <tr style={{ background: '#f0f0f0' }}>
                    <th style={thStyle}>Nº</th>
                    <th style={thStyle}>Tipo de Molino</th>
                    <th style={thStyle}>Cantidad</th>
                    <th style={thStyle}>Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ficha.molinos.map((m, i) => (
                    <tr key={m.id || i}>
                      <td style={tdStyle}>{i + 1}</td>
                      <td style={tdStyle}>{m.tipo_molino}</td>
                      <td style={{ ...tdStyle, textAlign: 'center', fontWeight: 700 }}>{m.cantidad}</td>
                      <td style={tdStyle}>{m.observaciones || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#888', fontStyle: 'italic' }}>Sin molinos registrados.</p>
            )}
          </PrintSection>

          <PrintSection title="V. CONSUMO MENSUAL DE COMBUSTIBLE">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <PrintRow label="Gasolina (litros / mes)" value={`${formatNumber(ficha.combustible_gasolina_litros, 0)} L`} />
                <PrintRow label="Diesel (litros / mes)" value={`${formatNumber(ficha.combustible_diesel_litros, 0)} L`} />
              </tbody>
            </table>
          </PrintSection>

          <PrintSection title="VI. UBICACIÓN DEL FRENTE DE TRABAJO">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                <PrintRow label="Coordenada ESTE" value={ficha.coordenada_este || '—'} />
                <PrintRow label="Coordenada NORTE" value={ficha.coordenada_norte || '—'} />
              </tbody>
            </table>
          </PrintSection>

          {ficha.imagenes && ficha.imagenes.length > 0 && (
            <PrintSection title="VII. FECHAS DE INSPECCIONES REALIZADAS">
              <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ccc' }}>
                <thead>
                  <tr style={{ background: '#f0f0f0' }}>
                    <th style={thStyle}>Nº</th>
                    <th style={thStyle}>Fecha</th>
                    <th style={thStyle}>Título / Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {ficha.imagenes.map((img, i) => (
                    <tr key={img.id || i}>
                      <td style={tdStyle}>{i + 1}</td>
                      <td style={tdStyle}>{formatDate(img.fecha_inspeccion)}</td>
                      <td style={tdStyle}>{img.titulo || '—'}{img.descripcion ? ` — ${img.descripcion}` : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </PrintSection>
          )}

          {ficha.observaciones && (
            <PrintSection title="VIII. OBSERVACIONES GENERALES">
              <p style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '4px', minHeight: '60px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                {ficha.observaciones}
              </p>
            </PrintSection>
          )}

          <div style={{ marginTop: '32px', borderTop: '1px solid #ddd', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#999' }}>
            <span>CVM-GGP-FC-{String(ficha.id).padStart(4, '0')} | Ficha de Caracterización</span>
            <span>Generado: {today}</span>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #ficha-print, #ficha-print * { visibility: visible !important; }
          #ficha-print { position: fixed !important; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
}
