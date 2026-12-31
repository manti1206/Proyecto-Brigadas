import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, AlertOctagon, Coins } from 'lucide-react';
import CardData from '../../components/common/CardData.jsx';
import { MESES_NOMBRES } from '../../utils/formatters.js';

export default function DashboardView({ db }) {
  const chartData = useMemo(() => {
    const historico = db?.recaudacion_historico || [];
    if (historico.length === 0) return [];

    const mensualData = {};
    historico.forEach(h => {
      const mes = h.mes_hist;
      if (!mensualData[mes]) {
        mensualData[mes] = { name: mes, mineria: 0, plantas: 0 };
      }
      if (h.tipo_up === 1) {
        mensualData[mes].mineria += Number(h.grs_recaudados || 0);
      } else if (h.tipo_up === 2) {
        mensualData[mes].plantas += Number(h.grs_recaudados || 0);
      }
    });

    return MESES_NOMBRES
      .filter(m => mensualData[m])
      .map(m => ({
        ...mensualData[m],
        mineria: Number(mensualData[m].mineria.toFixed(2)),
        plantas: Number(mensualData[m].plantas.toFixed(2)),
      }));
  }, [db?.recaudacion_historico]);

  if (!db || !db.recepcion_oro || !db.recepcion_planta) {
    return <div className="p-10 text-center">Cargando base de datos...</div>;
  }

  const historico = db.recaudacion_historico || [];
  const totalOro = historico
    .filter(h => h.tipo_up === 1)
    .reduce((acc, curr) => acc + Number(curr.grs_recaudados || 0), 0);
  const totalPlanta = historico
    .filter(h => h.tipo_up === 2)
    .reduce((acc, curr) => acc + Number(curr.grs_recaudados || 0), 0);
  const totalDeuda = (db.fichas_caracterizacion || []).reduce(
    (acc, curr) => acc + (curr.tiene_deuda ? Number(curr.deuda_monto || 0) : 0),
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CardData
          title="Oro Total (Grs)"
          value={`${(totalOro + totalPlanta).toFixed(2)} grs`}
          icon={<Coins size={24} />}
          subtitle="Acumulado histórico"
          colorClass="bg-amber-100 text-amber-600"
        />
        <CardData
          title="Total Deudas"
          value={`${totalDeuda.toLocaleString('es-VE', { minimumFractionDigits: 2 })} grs`}
          icon={<AlertOctagon size={24} />}
          subtitle="Monto total por cobrar"
          colorClass="bg-red-100 text-red-600"
        />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-6 border-b pb-2">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Activity size={18} className="text-amber-500" /> Recaudación Mensual: Minería vs Plantas
          </h3>
          <div className="flex gap-4 text-xs font-medium">
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-amber-500 rounded-sm"></span> Pequeña Minería
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-emerald-500 rounded-sm"></span> Plantas
            </div>
          </div>
        </div>

        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} unit="g" />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="mineria" name="Pequeña Minería" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={30} />
              <Bar dataKey="plantas" name="Plantas" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
