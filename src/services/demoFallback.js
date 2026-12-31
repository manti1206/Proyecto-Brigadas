import { createInitialDemoState } from '../data/demoData.js';
import { MESES_NOMBRES } from '../utils/formatters.js';

let state = createInitialDemoState();

function nextId(list, key = 'id') {
  return list.reduce((max, item) => Math.max(max, Number(item[key] || 0)), 0) + 1;
}

function addAudit(tabla, registroId, accion, usuarioId, valoresAnteriores = null, valoresNuevos = null) {
  state.log_auditoria.unshift({
    id: nextId(state.log_auditoria),
    nombre_tabla: tabla,
    registro_id: registroId,
    accion,
    usuario_id: usuarioId || 1,
    usuario_nombre: 'admin',
    valores_anteriores: valoresAnteriores ? JSON.stringify(valoresAnteriores) : null,
    valores_nuevos: valoresNuevos ? JSON.stringify(valoresNuevos) : null,
    fecha_accion: new Date().toISOString(),
  });
}

function syncHistorico(tipoUp, gramos, operacion = 'ADD') {
  const mesActual = MESES_NOMBRES[new Date().getMonth()];
  const delta = (parseFloat(gramos) || 0) * (operacion === 'ADD' ? 1 : -1);
  const existing = state.recaudacion_historico.find(
    h => h.mes_hist === mesActual && h.tipo_up === tipoUp
  );
  if (existing) {
    existing.grs_recaudados = Number((Number(existing.grs_recaudados) + delta).toFixed(3));
  } else {
    state.recaudacion_historico.push({
      id_hist: nextId(state.recaudacion_historico, 'id_hist'),
      mes_hist: mesActual,
      tipo_up: tipoUp,
      grs_recaudados: Number(delta.toFixed(3)),
    });
  }
}

function enrichOro(row) {
  const sector = state.sectores.find(s => s.id === row.sector_id);
  const area = sector ? state.areas.find(a => a.id === sector.area_id) : null;
  const empresa = state.empresas.find(e => e.id === row.empresa_id);
  const unidad = state.unidades_produccion.find(u => u.id === row.unidad_produccion_id);
  const ctrl = state.controladores_campo.find(c => c.id === row.controlador_id);

  return {
    ...row,
    unidad_nombre: unidad?.nombre || null,
    unidad_identificacion: unidad?.identificacion || null,
    unidad_representante: unidad?.representante_nombre || null,
    empresa_nombre: empresa?.nombre || null,
    empresa_rif: empresa?.rif || null,
    empresa_resp_nombre: empresa?.responsable_nombre || null,
    empresa_resp_cedula: empresa?.responsable_cedula || null,
    sector_nombre: sector?.nombre || null,
    sector_principal: area?.nombre || null,
    receptor_username: 'admin',
    controlador_nombre: ctrl?.nombre || null,
    controlador_cedula: ctrl?.cedula || null,
  };
}

function enrichPlanta(row) {
  const planta = state.plantas.find(p => p.id === row.planta_id);
  const ctrl = state.controladores_campo.find(c => c.id === row.controlador_id);
  return {
    ...row,
    planta_nombre: planta?.nombre || null,
    planta_rif: planta?.rif || null,
    planta_resp_nombre: planta?.responsable_nombre || null,
    planta_resp_cedula: planta?.responsable_cedula || null,
    receptor_username: 'admin',
    controlador_nombre: ctrl?.nombre || null,
    controlador_cedula: ctrl?.cedula || null,
  };
}

function enrichInsumos() {
  return state.catalogo_insumos.map(ins => {
    const stock = state.movimientos_insumos
      .filter(m => m.insumo_id === ins.id && !m.eliminado)
      .reduce((sum, m) => sum + (m.tipo_movimiento === 'ENTRADA' ? Number(m.cantidad) : -Number(m.cantidad)), 0);
    return { ...ins, stock_actual: Number(stock.toFixed(2)) };
  });
}

function parseUrl(path) {
  const [rawPathname, rawQuery = ''] = String(path).split('?');
  return {
    pathname: rawPathname.replace(/\/+$/, '') || '/',
    params: new URLSearchParams(rawQuery),
  };
}

export function resetDemoState() {
  state = createInitialDemoState();
}

export function handleDemoRequest(method = 'GET', path = '/', body = null) {
  const verb = method.toUpperCase();
  const { pathname, params } = parseUrl(path);

  if (pathname === '/health' && verb === 'GET') {
    return { success: true, message: 'Demo mode active' };
  }

  // Dashboard / histórico / auditoría
  if (pathname === '/recaudacion-historico' && verb === 'GET') {
    return { success: true, data: [...state.recaudacion_historico] };
  }
  if (pathname === '/auditoria' && verb === 'GET') {
    return { success: true, data: [...state.log_auditoria] };
  }
  if (pathname === '/dashboard' && verb === 'GET') {
    const activas = state.recepcion_oro.filter(r => !r.eliminado);
    return {
      success: true,
      data: {
        totalOro: activas.reduce((acc, r) => acc + Number(r.cantidad_gramos || 0), 0),
        actasActivas: activas.length,
        totalDeuda: state.fichas_caracterizacion
          .filter(f => f.activo && f.tiene_deuda)
          .reduce((acc, f) => acc + Number(f.deuda_monto || 0), 0),
      },
    };
  }

  // Áreas
  if (pathname === '/areas') {
    if (verb === 'GET') return { success: true, data: state.areas.filter(a => a.activo) };
    if (verb === 'POST') {
      const id = nextId(state.areas);
      state.areas.push({ id, nombre: String(body?.nombre || '').toUpperCase(), activo: 1 });
      return { success: true, id };
    }
  }
  let match = pathname.match(/^\/areas\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.areas.find(a => a.id === id);
    if (!item) return { success: false, error: 'Área no encontrada' };
    if (verb === 'PUT') {
      item.nombre = String(body?.nombre || item.nombre).toUpperCase();
      return { success: true };
    }
    if (verb === 'DELETE') {
      item.activo = 0;
      return { success: true };
    }
  }

  // Sectores
  if (pathname === '/sectores') {
    if (verb === 'GET') return { success: true, data: state.sectores.filter(s => s.activo) };
    if (verb === 'POST') {
      const id = nextId(state.sectores);
      state.sectores.push({
        id,
        area_id: parseInt(body?.area_id, 10),
        codigo: body?.codigo || `SEC-${String(id).padStart(3, '0')}`,
        nombre: String(body?.nombre || '').toUpperCase(),
        activo: 1,
      });
      return { success: true, id };
    }
  }
  match = pathname.match(/^\/sectores\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.sectores.find(s => s.id === id);
    if (!item) return { success: false, error: 'Sector no encontrado' };
    if (verb === 'PUT') {
      item.nombre = String(body?.nombre || item.nombre).toUpperCase();
      item.codigo = body?.codigo || item.codigo;
      item.area_id = parseInt(body?.area_id || item.area_id, 10);
      return { success: true };
    }
    if (verb === 'DELETE') {
      item.activo = 0;
      return { success: true };
    }
  }

  // Empresas
  if (pathname === '/empresas') {
    if (verb === 'GET') {
      const data = state.empresas
        .filter(e => e.activo)
        .map(e => ({ ...e, sector_nombre: state.sectores.find(s => s.id === e.sector_id)?.nombre || '—' }));
      return { success: true, data };
    }
    if (verb === 'POST') {
      const id = nextId(state.empresas);
      state.empresas.push({ id, ...body, sector_id: parseInt(body?.sector_id, 10), activo: 1 });
      return { success: true, id };
    }
  }
  match = pathname.match(/^\/empresas\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.empresas.find(e => e.id === id);
    if (!item) return { success: false, error: 'Empresa no encontrada' };
    if (verb === 'PUT') {
      Object.assign(item, body, { sector_id: parseInt(body?.sector_id || item.sector_id, 10) });
      return { success: true };
    }
    if (verb === 'DELETE') {
      item.activo = 0;
      return { success: true };
    }
  }

  // Unidades
  if (pathname === '/unidades' && verb === 'GET') {
    return { success: true, data: state.unidades_produccion.filter(u => u.activo) };
  }

  // Controladores
  if (pathname === '/controladores') {
    if (verb === 'GET') return { success: true, data: state.controladores_campo.filter(c => c.activo) };
    if (verb === 'POST') {
      const id = nextId(state.controladores_campo);
      state.controladores_campo.push({
        id,
        nombre: String(body?.nombre || '').toUpperCase(),
        cedula: body?.cedula || '',
        area_id: parseInt(body?.area_id, 10),
        activo: 1,
      });
      return { success: true, id };
    }
  }
  match = pathname.match(/^\/controladores\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.controladores_campo.find(c => c.id === id);
    if (!item) return { success: false, error: 'Controlador no encontrado' };
    if (verb === 'PUT') {
      item.nombre = String(body?.nombre || item.nombre).toUpperCase();
      item.cedula = body?.cedula || item.cedula;
      item.area_id = parseInt(body?.area_id || item.area_id, 10);
      return { success: true };
    }
    if (verb === 'DELETE') {
      item.activo = 0;
      return { success: true };
    }
  }

  // Plantas catálogo
  if (pathname === '/plantas') {
    if (verb === 'GET') return { success: true, data: state.plantas.filter(p => p.activo) };
    if (verb === 'POST') {
      const id = nextId(state.plantas);
      state.plantas.push({
        id,
        nombre: String(body?.nombre || '').toUpperCase(),
        rif: body?.rif || '',
        responsable_nombre: body?.responsable_nombre || '',
        responsable_cedula: body?.responsable_cedula || '',
        activo: 1,
      });
      return { success: true, id };
    }
  }
  match = pathname.match(/^\/plantas\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.plantas.find(p => p.id === id);
    if (!item) return { success: false, error: 'Planta no encontrada' };
    if (verb === 'PUT') {
      Object.assign(item, { ...body, nombre: String(body?.nombre || item.nombre).toUpperCase() });
      return { success: true };
    }
    if (verb === 'DELETE') {
      item.activo = 0;
      return { success: true };
    }
  }

  // Recepción de Oro
  if (pathname === '/oro/next-correlative' && verb === 'GET') {
    const areaId = parseInt(params.get('area_id'), 10);
    const count = state.recepcion_oro.filter(r => {
      if (!areaId) return true;
      const sector = state.sectores.find(s => s.id === r.sector_id);
      return sector?.area_id === areaId;
    }).length;
    return { success: true, correlative: count + 1 };
  }
  if (pathname === '/oro') {
    if (verb === 'GET') {
      return { success: true, data: state.recepcion_oro.map(enrichOro).sort((a, b) => b.id - a.id) };
    }
    if (verb === 'POST') {
      const id = nextId(state.recepcion_oro);
      const detalles = Array.isArray(body?.detalles)
        ? body.detalles.map((d, idx) => ({
            id: idx + 1,
            recepcion_id: id,
            item_numero: idx + 1,
            cantidad_piezas: d.piezas || '1',
            peso_bruto: parseFloat(d.bruto) || 0,
            tipo_ley: d.ley || null,
            peso_fino: d.fino ? parseFloat(d.fino) : null,
            observaciones_concepto: d.concepto || null,
          }))
        : [];
      const row = {
        id,
        numero_acta: body?.numero_acta || `CVM-DEMO-${id}`,
        unidad_produccion_id: null,
        sector_id: parseInt(body?.sector_id, 10),
        empresa_id: parseInt(body?.empresa_id, 10) || null,
        controlador_id: parseInt(body?.controlador_id, 10) || null,
        usuario_receptor_id: body?.usuario_receptor_id || 1,
        cantidad_gramos: parseFloat(body?.cantidad_gramos),
        peso_fino: body?.peso_fino ? parseFloat(body.peso_fino) : null,
        url_foto_balanza: body?.foto_balanza || null,
        fecha_operacion_real: new Date().toISOString(),
        observaciones: body?.observaciones || null,
        observaciones_acta: body?.observaciones_acta || null,
        observaciones_concepto: body?.observaciones_concepto || null,
        eliminado: 0,
        detalles,
      };
      state.recepcion_oro.unshift(row);
      syncHistorico(1, row.cantidad_gramos, 'ADD');
      addAudit('recepcion_oro', id, 'INSERT', row.usuario_receptor_id, null, {
        numero_acta: row.numero_acta,
        cantidad_gramos: row.cantidad_gramos,
      });
      return { success: true, id, numero_acta: row.numero_acta, message: 'Acta registrada (demo)' };
    }
  }
  match = pathname.match(/^\/oro\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.recepcion_oro.find(r => r.id === id);
    if (!item) return { success: false, error: 'Acta no encontrada' };
    if (verb === 'PUT') {
      const before = { cantidad_gramos: item.cantidad_gramos, observaciones_acta: item.observaciones_acta };
      const oldGrams = item.cantidad_gramos;
      item.cantidad_gramos = parseFloat(body?.cantidad_gramos);
      item.observaciones = body?.observaciones || null;
      item.observaciones_acta = body?.observaciones_acta || null;
      item.observaciones_concepto = body?.observaciones_concepto || null;
      item.peso_fino = body?.peso_fino ? parseFloat(body.peso_fino) : null;
      if (oldGrams !== item.cantidad_gramos) {
        syncHistorico(1, oldGrams, 'SUB');
        syncHistorico(1, item.cantidad_gramos, 'ADD');
      }
      addAudit('recepcion_oro', id, 'UPDATE', body?.usuario_id, before, {
        cantidad_gramos: item.cantidad_gramos,
        observaciones_acta: item.observaciones_acta,
      });
      return { success: true, message: 'Acta actualizada (demo)' };
    }
    if (verb === 'DELETE') {
      if (item.eliminado) return { success: false, error: 'El acta ya se encuentra anulada' };
      item.eliminado = 1;
      syncHistorico(1, item.cantidad_gramos, 'SUB');
      addAudit('recepcion_oro', id, 'SOFT_DELETE', body?.usuario_id, { numero_acta: item.numero_acta }, { eliminado: true });
      return { success: true, message: 'Acta anulada (demo)' };
    }
  }

  // Recepción Planta
  if (pathname === '/recepcion-planta/next-correlative' && verb === 'GET') {
    const plantaId = parseInt(params.get('planta_id'), 10);
    const count = state.recepcion_planta.filter(r => !plantaId || r.planta_id === plantaId).length;
    return { success: true, correlative: count + 1 };
  }
  if (pathname === '/recepcion-planta') {
    if (verb === 'GET') {
      return { success: true, data: state.recepcion_planta.map(enrichPlanta).sort((a, b) => b.id - a.id) };
    }
    if (verb === 'POST') {
      const id = nextId(state.recepcion_planta);
      const detalles = Array.isArray(body?.detalles)
        ? body.detalles.map((d, idx) => ({
            id: idx + 1,
            recepcion_id: id,
            item_numero: idx + 1,
            cantidad_piezas: d.piezas || '1',
            peso_bruto: parseFloat(d.bruto) || 0,
            tipo_ley: d.ley || null,
            peso_fino: d.fino ? parseFloat(d.fino) : null,
            observaciones_concepto: d.concepto || null,
          }))
        : [];
      const row = {
        id,
        numero_acta: body?.numero_acta || `CVM-PLANTA-DEMO-${id}`,
        planta_id: parseInt(body?.planta_id, 10),
        controlador_id: parseInt(body?.controlador_id, 10) || null,
        usuario_receptor_id: body?.usuario_receptor_id || 1,
        cantidad_gramos: parseFloat(body?.cantidad_gramos),
        peso_fino: body?.peso_fino ? parseFloat(body.peso_fino) : null,
        url_foto_balanza: body?.foto_balanza || null,
        fecha_operacion_real: new Date().toISOString(),
        observaciones: body?.observaciones || null,
        observaciones_acta: body?.observaciones_acta || null,
        observaciones_concepto: body?.observaciones_concepto || null,
        eliminado: 0,
        detalles,
      };
      state.recepcion_planta.unshift(row);
      syncHistorico(2, row.cantidad_gramos, 'ADD');
      addAudit('recepcion_planta', id, 'INSERT', row.usuario_receptor_id, null, {
        numero_acta: row.numero_acta,
        cantidad_gramos: row.cantidad_gramos,
      });
      return { success: true, id, numero_acta: row.numero_acta, message: 'Acta registrada (demo)' };
    }
  }
  match = pathname.match(/^\/recepcion-planta\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const item = state.recepcion_planta.find(r => r.id === id);
    if (!item) return { success: false, error: 'Acta de planta no encontrada' };
    if (verb === 'PUT') {
      const oldGrams = item.cantidad_gramos;
      item.cantidad_gramos = parseFloat(body?.cantidad_gramos);
      item.observaciones = body?.observaciones || null;
      item.observaciones_acta = body?.observaciones_acta || null;
      item.observaciones_concepto = body?.observaciones_concepto || null;
      item.peso_fino = body?.peso_fino ? parseFloat(body.peso_fino) : null;
      if (oldGrams !== item.cantidad_gramos) {
        syncHistorico(2, oldGrams, 'SUB');
        syncHistorico(2, item.cantidad_gramos, 'ADD');
      }
      addAudit('recepcion_planta', id, 'UPDATE', body?.usuario_id, { cantidad_gramos: oldGrams }, { cantidad_gramos: item.cantidad_gramos });
      return { success: true, message: 'Acta actualizada (demo)' };
    }
    if (verb === 'DELETE') {
      if (item.eliminado) return { success: false, error: 'El acta ya se encuentra anulada' };
      item.eliminado = 1;
      syncHistorico(2, item.cantidad_gramos, 'SUB');
      addAudit('recepcion_planta', id, 'SOFT_DELETE', body?.usuario_id, { numero_acta: item.numero_acta }, { eliminado: true });
      return { success: true, message: 'Acta anulada (demo)' };
    }
  }

  // Insumos y Movimientos
  if (pathname === '/insumos' && verb === 'GET') {
    return { success: true, data: enrichInsumos() };
  }
  if (pathname === '/movimientos') {
    if (verb === 'GET') {
      const data = state.movimientos_insumos
        .filter(m => !m.eliminado)
        .sort((a, b) => b.id - a.id)
        .map(m => {
          const ins = state.catalogo_insumos.find(i => i.id === m.insumo_id);
          const sec = state.sectores.find(s => s.id === m.sector_destino_id);
          return { ...m, insumo_nombre: ins?.descripcion || null, codigo: ins?.codigo || null, sector_nombre: sec?.nombre || null };
        });
      return { success: true, data };
    }
    if (verb === 'POST') {
      const id = nextId(state.movimientos_insumos);
      const row = {
        id,
        insumo_id: parseInt(body?.insumo_id, 10),
        sector_destino_id: parseInt(body?.sector_destino_id, 10) || 1,
        tipo_movimiento: body?.tipo_movimiento,
        cantidad: parseFloat(body?.cantidad),
        fecha_operacion_real: new Date().toISOString(),
        usuario_registro_id: body?.usuario_registro_id || 1,
        eliminado: 0,
      };
      state.movimientos_insumos.unshift(row);
      addAudit('movimientos_insumos', id, 'INSERT', row.usuario_registro_id, null, row);
      return { success: true, id, message: 'Movimiento registrado (demo)' };
    }
  }

  // Combustible
  if (pathname === '/combustible') {
    if (verb === 'GET') {
      const data = state.despacho_combustible
        .filter(d => !d.eliminado)
        .sort((a, b) => b.id - a.id)
        .map(d => {
          const sec = state.sectores.find(s => s.id === d.sector_id);
          const area = sec ? state.areas.find(a => a.id === sec.area_id) : null;
          return { ...d, sector_nombre: sec?.nombre || null, area_nombre: area?.nombre || null };
        });
      return { success: true, data };
    }
    if (verb === 'POST') {
      const id = nextId(state.despacho_combustible);
      const row = {
        id,
        numero_guia: `GUIA-DEMO-${String(id).padStart(3, '0')}`,
        sector_id: parseInt(body?.sector_id, 10),
        vehiculo_equipo: body?.vehiculo_equipo,
        cantidad_litros: parseFloat(body?.cantidad_litros),
        fecha_operacion_real: new Date().toISOString(),
        usuario_despacho_id: body?.usuario_despacho_id || 1,
        eliminado: 0,
      };
      state.despacho_combustible.unshift(row);
      addAudit('despacho_combustible', id, 'INSERT', row.usuario_despacho_id, null, {
        num_guia: row.numero_guia,
        cantidad_litros: row.cantidad_litros,
      });
      return { success: true, id, message: 'Despacho registrado (demo)' };
    }
  }

  // Inspecciones
  if (pathname === '/inspecciones') {
    if (verb === 'GET') {
      const data = state.bitacora_inspecciones
        .filter(b => !b.eliminado)
        .sort((a, b) => b.id - a.id)
        .map(b => {
          const sec = state.sectores.find(s => s.id === b.sector_id);
          const area = sec ? state.areas.find(a => a.id === sec.area_id) : null;
          return { ...b, sector_nombre: sec?.nombre || null, area_nombre: area?.nombre || null, inspector_username: 'admin' };
        });
      return { success: true, data };
    }
    if (verb === 'POST') {
      const id = nextId(state.bitacora_inspecciones);
      const row = {
        id,
        sector_id: parseInt(body?.sector_id, 10),
        usuario_inspector_id: body?.usuario_inspector_id || 1,
        fecha_inspeccion: new Date().toISOString().slice(0, 10),
        tipo_registro: body?.tipo_registro || 'INSPECCION_SEGURIDAD',
        hallazgos_observaciones: body?.hallazgos_observaciones,
        url_documento_adjunto: 'N/A',
        fecha_registro_sistema: new Date().toISOString(),
        eliminado: 0,
      };
      state.bitacora_inspecciones.unshift(row);
      addAudit('bitacora_inspecciones', id, 'INSERT', row.usuario_inspector_id, null, {
        sector_id: row.sector_id,
        tipo_registro: row.tipo_registro,
      });
      return { success: true, id, message: 'Inspección registrada (demo)' };
    }
  }

  // Fichas
  if (pathname === '/fichas') {
    if (verb === 'GET') {
      return { success: true, data: state.fichas_caracterizacion.filter(f => f.activo) };
    }
    if (verb === 'POST') {
      const empresaId = parseInt(body?.empresa_id, 10);
      const hasDebt = Boolean(body?.tiene_deuda);
      let existing = state.fichas_caracterizacion.find(f => f.empresa_id === empresaId && f.activo);
      if (existing) {
        Object.assign(existing, {
          plan_arrime_monto: parseFloat(body?.plan_arrime_monto) || 0,
          plan_arrime_descripcion: body?.plan_arrime_descripcion || null,
          tiene_deuda: hasDebt ? 1 : 0,
          deuda_monto: hasDebt ? (parseFloat(body?.deuda_monto) || 0) : 0,
          deuda_descripcion: hasDebt ? (body?.deuda_descripcion || null) : null,
          combustible_gasolina_litros: parseFloat(body?.combustible_gasolina_litros) || 0,
          combustible_diesel_litros: parseFloat(body?.combustible_diesel_litros) || 0,
          coordenada_este: body?.coordenada_este || null,
          coordenada_norte: body?.coordenada_norte || null,
          observaciones: body?.observaciones || null,
          actualizado_en: new Date().toISOString(),
        });
      } else {
        existing = {
          id: nextId(state.fichas_caracterizacion),
          empresa_id: empresaId,
          plan_arrime_monto: parseFloat(body?.plan_arrime_monto) || 0,
          plan_arrime_moneda: 'GR',
          plan_arrime_descripcion: body?.plan_arrime_descripcion || null,
          tiene_deuda: hasDebt ? 1 : 0,
          deuda_monto: hasDebt ? (parseFloat(body?.deuda_monto) || 0) : 0,
          deuda_descripcion: hasDebt ? (body?.deuda_descripcion || null) : null,
          combustible_gasolina_litros: parseFloat(body?.combustible_gasolina_litros) || 0,
          combustible_diesel_litros: parseFloat(body?.combustible_diesel_litros) || 0,
          coordenada_este: body?.coordenada_este || null,
          coordenada_norte: body?.coordenada_norte || null,
          observaciones: body?.observaciones || null,
          activo: 1,
          actualizado_en: new Date().toISOString(),
        };
        state.fichas_caracterizacion.push(existing);
      }
      if (Array.isArray(body?.molinos)) {
        state.molinos_empresa = state.molinos_empresa.filter(m => m.ficha_id !== existing.id);
        body.molinos.forEach(m => {
          if (m.tipo_molino && Number(m.cantidad) > 0) {
            state.molinos_empresa.push({
              id: nextId(state.molinos_empresa),
              ficha_id: existing.id,
              tipo_molino: m.tipo_molino,
              cantidad: parseInt(m.cantidad, 10),
              observaciones: m.observaciones || null,
            });
          }
        });
      }
      return { success: true, id: existing.id, message: 'Ficha guardada (demo)' };
    }
  }
  if (pathname === '/fichas-empresas' && verb === 'GET') {
    const areaId = parseInt(params.get('area_id'), 10);
    const sectorId = parseInt(params.get('sector_id'), 10);
    const data = state.empresas
      .filter(e => e.activo)
      .map(e => {
        const sec = state.sectores.find(s => s.id === e.sector_id);
        const area = sec ? state.areas.find(a => a.id === sec.area_id) : null;
        return { ...e, sector_nombre: sec?.nombre || '—', area_nombre: area?.nombre || '—', _area_id: sec?.area_id };
      })
      .filter(e => {
        if (sectorId) return e.sector_id === sectorId;
        if (areaId) return e._area_id === areaId;
        return true;
      });
    return { success: true, data };
  }
  match = pathname.match(/^\/fichas\/(\d+)\/imagenes$/);
  if (match && verb === 'POST') {
    const empresaId = parseInt(match[1], 10);
    const id = nextId(state.imagenes_inspeccion_empresa);
    state.imagenes_inspeccion_empresa.unshift({
      id,
      empresa_id: empresaId,
      ficha_id: body?.ficha_id || null,
      titulo: body?.titulo || 'Inspección',
      descripcion: body?.descripcion || null,
      imagen_base64: body?.imagen_base64,
      fecha_inspeccion: body?.fecha_inspeccion,
      creado_en: new Date().toISOString(),
    });
    return { success: true, id };
  }
  match = pathname.match(/^\/fichas\/(\d+)$/);
  if (match && verb === 'GET') {
    const empresaId = parseInt(match[1], 10);
    const ficha = state.fichas_caracterizacion.find(f => f.empresa_id === empresaId && f.activo);
    if (!ficha) return { success: true, data: null };
    const molinos = state.molinos_empresa.filter(m => m.ficha_id === ficha.id);
    const imagenes = state.imagenes_inspeccion_empresa
      .filter(img => img.empresa_id === empresaId)
      .map(({ imagen_base64: _b64, ...meta }) => meta);
    return { success: true, data: { ...ficha, molinos, imagenes } };
  }
  match = pathname.match(/^\/fichas-imagen\/(\d+)$/);
  if (match) {
    const imgId = parseInt(match[1], 10);
    if (verb === 'GET') {
      const img = state.imagenes_inspeccion_empresa.find(i => i.id === imgId);
      return img ? { success: true, data: img } : { success: false, error: 'Imagen no encontrada' };
    }
    if (verb === 'DELETE') {
      state.imagenes_inspeccion_empresa = state.imagenes_inspeccion_empresa.filter(i => i.id !== imgId);
      return { success: true };
    }
  }

  return { success: false, error: `Ruta demo no implementada: ${verb} ${pathname}` };
}
