import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Activity, Database } from 'lucide-react';
import { useSigoData } from './hooks/useSigoData.js';
import Sidebar from './components/layout/Sidebar.jsx';
import Toast from './components/common/Toast.jsx';
import DashboardView from './features/dashboard/DashboardView.jsx';
import RecepcionOroView from './features/oro/RecepcionOroView.jsx';
import RecepcionPlantaView from './features/plantas/RecepcionPlantaView.jsx';
import InventarioView from './features/inventario/InventarioView.jsx';
import CombustibleView from './features/combustible/CombustibleView.jsx';
import InspeccionesView from './features/inspecciones/InspeccionesView.jsx';
import FichasCaracterizacionView from './features/fichas/FichasCaracterizacionView.jsx';
import AdministracionView from './features/admin/AdministracionView.jsx';
import AuditoriaView from './features/auditoria/AuditoriaView.jsx';

const CURRENT_USER = {
  id: 1,
  rol_id: 1,
  username: 'admin',
  nombre_completo: 'Usuario DB (Admin)',
};

const TAB_TITLES = {
  dashboard: 'Dashboard General',
  oro: 'Recepción de Oro',
  planta: 'Recepción Planta',
  inventario: 'Inventario Planta',
  combustible: 'Control Combustible',
  inspecciones: 'Inspecciones SSST',
  fichas: 'Fichas Caracterización',
  admin: 'Administración',
  auditoria: 'Auditoría DB',
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [openSections, setOpenSections] = useState({ mineria: true, plantas: true, admin: false });
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const { db, loading, connectionMode, refreshSlices } = useSigoData(showToast);

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden print:bg-white">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        openSections={openSections}
        setOpenSections={setOpenSections}
        currentUser={CURRENT_USER}
      />

      <main className="flex-1 overflow-auto bg-slate-50 relative print:bg-white print:overflow-visible">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-20 shadow-sm print:hidden">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            {TAB_TITLES[activeTab] || activeTab}
          </h2>
          <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full flex items-center gap-2">
            <Database
              size={14}
              className={
                connectionMode === 'mysql'
                  ? 'text-emerald-500'
                  : connectionMode === 'demo'
                    ? 'text-amber-500'
                    : 'text-red-500'
              }
            />
            {loading
              ? 'Conectando...'
              : connectionMode === 'mysql'
                ? 'DB Conectada (MySQL)'
                : connectionMode === 'demo'
                  ? 'Modo Demo (Datos Ficticios)'
                  : 'Sin conexión a API'}
          </div>
        </header>

        <div className="p-6 max-w-7xl mx-auto print:p-0 print:max-w-none relative">
          <Toast toast={toast} onClose={() => setToast(null)} />

          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 opacity-50">
              <Activity className="animate-spin mb-4 text-amber-500" size={48} />
              <p className="font-bold text-slate-500">Conectando a MySQL...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && <DashboardView db={db} />}
              {activeTab === 'oro' && (
                <RecepcionOroView
                  db={db}
                  currentUser={CURRENT_USER}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'planta' && (
                <RecepcionPlantaView
                  db={db}
                  currentUser={CURRENT_USER}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'inventario' && (
                <InventarioView
                  db={db}
                  currentUser={CURRENT_USER}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'combustible' && (
                <CombustibleView
                  db={db}
                  currentUser={CURRENT_USER}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'inspecciones' && (
                <InspeccionesView
                  db={db}
                  currentUser={CURRENT_USER}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'fichas' && (
                <FichasCaracterizacionView
                  db={db}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'admin' && (
                <AdministracionView
                  db={db}
                  refreshSlices={refreshSlices}
                  showToast={showToast}
                />
              )}
              {activeTab === 'auditoria' && <AuditoriaView db={db} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
