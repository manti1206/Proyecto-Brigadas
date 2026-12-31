import { useState, useEffect, useCallback } from 'react';
import { apiGetSafe } from '../services/api.js';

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

export function useSigoData(showToast) {
  const [db, setDb] = useState(dbInitialState);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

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
        const keys = Object.keys(SLICE_ENDPOINTS);
        const entries = await Promise.all(
          keys.map(async (key) => {
            const res = await apiGetSafe(SLICE_ENDPOINTS[key]);
            return [key, res];
          })
        );

        if (!active) return;

        const nextDb = { ...dbInitialState };
        let okCount = 0;
        for (const [key, res] of entries) {
          if (res.success) okCount++;
          nextDb[key] = res.data || [];
        }

        setDb(nextDb);
        setConnected(okCount > 0);
        if (okCount === 0) {
          showToast('No se pudo conectar con el servidor backend.', 'error');
        }
      } catch {
        if (active) {
          setConnected(false);
          showToast('Error de conexión crítica con el servidor.', 'error');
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

  return { db, setDb, loading, connected, refreshSlices };
}
