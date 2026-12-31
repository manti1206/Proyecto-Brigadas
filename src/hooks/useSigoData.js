import { useState, useEffect, useCallback } from 'react';
import { API_URL, apiGetSafe, setDemoMode } from '../services/api.js';
import { handleDemoRequest } from '../services/demoFallback.js';

export const dbInitialState = {
  roles: [],
  usuarios: [],
  log_auditoria: [],
  areas: [],
  sectores: [],
  unidades_produccion: [],
  empresas: [],
  recepcion_oro: [],
  catalogo_insumos: [],
  movimientos_insumos: [],
  despacho_combustible: [],
  bitacora_inspecciones: [],
  controladores_campo: [],
  plantas: [],
  recepcion_planta: [],
  recaudacion_historico: [],
  fichas_caracterizacion: [],
};

const SLICE_ENDPOINTS = {
  areas: '/areas',
  sectores: '/sectores',
  unidades_produccion: '/unidades',
  empresas: '/empresas',
  recepcion_oro: '/oro',
  catalogo_insumos: '/insumos',
  movimientos_insumos: '/movimientos',
  despacho_combustible: '/combustible',
  bitacora_inspecciones: '/inspecciones',
  log_auditoria: '/auditoria',
  controladores_campo: '/controladores',
  plantas: '/plantas',
  recepcion_planta: '/recepcion-planta',
  recaudacion_historico: '/recaudacion-historico',
  fichas_caracterizacion: '/fichas',
};

async function checkBackendDatabase() {
  try {
    const response = await fetch(`${API_URL}/areas`);
    if (!response.ok) return false;
    const json = await response.json();
    return Boolean(json && json.success);
  } catch {
    return false;
  }
}

export function useSigoData(showToast) {
  const [db, setDb] = useState(dbInitialState);
  const [loading, setLoading] = useState(true);
  const [connectionMode, setConnectionMode] = useState('loading');

  const refreshSlices = useCallback(async (keys) => {
    const entries = await Promise.all(
      keys.map(async (key) => {
        const res = await apiGetSafe(SLICE_ENDPOINTS[key]);
        return [key, res];
      })
    );

    const anyOk = entries.some(([, res]) => res.success);
    setDb(prev => {
      const next = { ...prev };
      for (const [key, res] of entries) {
        if (res.success && Array.isArray(res.data)) {
          next[key] = res.data;
        }
      }
      return next;
    });
    return anyOk;
  }, []);

  useEffect(() => {
    let active = true;

    const loadAll = async () => {
      try {
        setLoading(true);
        const mysqlReady = await checkBackendDatabase();
        if (!active) return;

        const keys = Object.keys(SLICE_ENDPOINTS);
        const nextDb = { ...dbInitialState };

        if (mysqlReady) {
          setDemoMode(false);
          const entries = await Promise.all(
            keys.map(async (key) => [key, await apiGetSafe(SLICE_ENDPOINTS[key])])
          );
          if (!active) return;
          for (const [key, res] of entries) {
            nextDb[key] = res.data || [];
          }
          setDb(nextDb);
          setConnectionMode('mysql');
        } else {
          setDemoMode(true);
          for (const key of keys) {
            const res = handleDemoRequest('GET', SLICE_ENDPOINTS[key]);
            nextDb[key] = res.data || [];
          }
          setDb(nextDb);
          setConnectionMode('demo');
          showToast('MySQL no detectado: usando datos ficticios de demostración.', 'success');
        }
      } catch {
        if (active) {
          setDemoMode(true);
          setConnectionMode('offline');
          showToast('Error de conexión con el servidor.', 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [showToast]);

  return {
    db,
    setDb,
    loading,
    connected: connectionMode === 'mysql',
    connectionMode,
    refreshSlices,
  };
}
