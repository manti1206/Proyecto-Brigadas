const express = require('express');
const db = require('../db');
const { logAudit } = require('../services/auditService');
const { syncHistoricalData } = require('../services/historicoService');

const router = express.Router();

router.get('/oro/next-correlative', async (req, res) => {
  try {
    const { area_id } = req.query;
    const year = new Date().getFullYear();

    let query = 'SELECT COUNT(*) as total FROM recepcion_oro r';
    let params = [];

    if (area_id) {
      query += ' JOIN sectores s ON r.sector_id = s.id WHERE s.area_id = ? AND (YEAR(r.fecha_operacion_real) = ? OR YEAR(r.fecha_registro_sistema) = ?)';
      params = [area_id, year, year];
    } else {
      query += ' WHERE YEAR(r.fecha_operacion_real) = ? OR YEAR(r.fecha_registro_sistema) = ?';
      params = [year, year];
    }

    const [[count]] = await db.query(query, params);
    const next = (count.total || 0) + 1;
    res.json({ success: true, correlative: next });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/oro', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT o.*,
             o.observaciones_acta,
             o.peso_fino,
             COALESCE(p.nombre, s.responsable_nombre) as unidad_nombre,
             COALESCE(p.identificacion, s.responsable_cedula) as unidad_identificacion,
             COALESCE(p.representante_nombre, s.responsable_nombre) as unidad_representante,
             e.id as empresa_id,
             e.nombre as empresa_nombre,
             e.rif as empresa_rif,
             e.responsable_nombre as empresa_resp_nombre,
             e.responsable_cedula as empresa_resp_cedula,
             s.nombre as sector_nombre,
             a.nombre as sector_principal,
             u.username as receptor_username,
             c.nombre as controlador_nombre,
             c.cedula as controlador_cedula
      FROM recepcion_oro o
      LEFT JOIN unidades_produccion p ON o.unidad_produccion_id = p.id
      LEFT JOIN sectores s ON o.sector_id = s.id
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN empresas e ON o.empresa_id = e.id
      LEFT JOIN usuarios u ON o.usuario_receptor_id = u.id
      LEFT JOIN controladores_campo c ON o.controlador_id = c.id
      ORDER BY o.id DESC
    `);

    const [allDetails] = await db.query('SELECT * FROM recepcion_oro_detalles ORDER BY item_numero ASC');
    const detailsByRecepcion = new Map();
    for (const detail of allDetails) {
      if (!detailsByRecepcion.has(detail.recepcion_id)) {
        detailsByRecepcion.set(detail.recepcion_id, []);
      }
      detailsByRecepcion.get(detail.recepcion_id).push(detail);
    }

    const enrichedRows = rows.map(r => ({
      ...r,
      detalles: detailsByRecepcion.get(r.id) || [],
    }));

    res.json({ success: true, data: enrichedRows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/oro', async (req, res) => {
  const {
    numero_acta, unidad_produccion_id, sector_id, empresa_id, controlador_id,
    usuario_receptor_id, cantidad_gramos, observaciones, observaciones_acta,
    observaciones_concepto, peso_fino, foto_balanza, detalles,
  } = req.body;

  if (!numero_acta || !sector_id || !cantidad_gramos || !foto_balanza) {
    return res.status(400).json({
      success: false,
      error: 'Faltan campos obligatorios (Número de Acta, Sector, Gramos o Foto)',
    });
  }

  if (isNaN(parseFloat(cantidad_gramos)) || parseFloat(cantidad_gramos) <= 0) {
    return res.status(400).json({
      success: false,
      error: 'La cantidad de gramos debe ser un número mayor a cero',
    });
  }

  try {
    const [[areaObj]] = await db.query(
      'SELECT a.id as area_id, a.nombre as area_nombre FROM sectores s JOIN areas a ON s.area_id = a.id WHERE s.id = ?',
      [sector_id]
    );
    const mainSectorName = areaObj ? areaObj.area_nombre.toUpperCase() : 'SECTOR';

    const year = new Date().getFullYear();
    const [[countInfo]] = await db.query(
      'SELECT COUNT(*) as total FROM recepcion_oro r JOIN sectores s ON r.sector_id = s.id WHERE s.area_id = ? AND (YEAR(r.fecha_operacion_real) = ? OR YEAR(r.fecha_registro_sistema) = ?)',
      [areaObj ? areaObj.area_id : 0, year, year]
    );

    let nextCorrelative = (countInfo.total || 0) + 1;
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    let newId;
    let final_numero_acta = numero_acta;
    let maxRetries = 10;

    while (maxRetries > 0) {
      final_numero_acta = `CVM-GGP-GPM-${mainSectorName}-AE-${String(nextCorrelative).padStart(4, '0')}-${month}/${year}`;
      try {
        const [result] = await db.query(
          `INSERT INTO recepcion_oro (numero_acta, unidad_produccion_id, sector_id, empresa_id, controlador_id, usuario_receptor_id, cantidad_gramos,
           observaciones, observaciones_acta, observaciones_concepto, peso_fino, url_foto_balanza, fecha_operacion_real)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            final_numero_acta, unidad_produccion_id || null, sector_id, empresa_id || null, controlador_id || null,
            usuario_receptor_id || 1, cantidad_gramos, observaciones || null, observaciones_acta || null,
            observaciones_concepto || null, peso_fino || null, foto_balanza,
          ]
        );
        newId = result.insertId;
        break;
      } catch (err) {
        if (err.code === 'ER_DUP_ENTRY' && err.message.includes('numero_acta')) {
          nextCorrelative++;
          maxRetries--;
          if (maxRetries === 0) {
            throw new Error('No se pudo generar un número de acta único de forma automática.');
          }
        } else {
          throw err;
        }
      }
    }

    if (detalles && Array.isArray(detalles)) {
      await Promise.all(
        detalles.map((d, i) =>
          db.query(
            `INSERT INTO recepcion_oro_detalles (recepcion_id, item_numero, cantidad_piezas, peso_bruto, tipo_ley, peso_fino, observaciones_concepto)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [newId, i + 1, d.piezas || '1', d.bruto || 0, d.ley || null, d.fino || null, d.concepto || null]
          )
        )
      );
    }

    await Promise.all([
      logAudit('recepcion_oro', newId, 'INSERT', usuario_receptor_id, null, {
        numero_acta: final_numero_acta,
        cantidad_gramos,
        unidad_produccion_id,
        sector_id,
      }),
      syncHistoricalData(1, cantidad_gramos, 'ADD'),
    ]);

    res.json({ success: true, message: 'Acta registrada', id: newId, numero_acta: final_numero_acta });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/oro/:id', async (req, res) => {
  const { cantidad_gramos, observaciones, observaciones_acta, observaciones_concepto, peso_fino, usuario_id } = req.body;
  const id = req.params.id;

  if (isNaN(parseFloat(cantidad_gramos)) || parseFloat(cantidad_gramos) <= 0) {
    return res.status(400).json({
      success: false,
      error: 'La cantidad de gramos debe ser un número mayor a cero',
    });
  }

  try {
    const [[antes]] = await db.query(
      'SELECT cantidad_gramos, observaciones, observaciones_acta, observaciones_concepto, peso_fino FROM recepcion_oro WHERE id=?',
      [id]
    );
    if (!antes) {
      return res.status(404).json({ success: false, error: 'Acta no encontrada' });
    }

    await db.query(
      `UPDATE recepcion_oro SET cantidad_gramos=?, observaciones=?, observaciones_acta=?, observaciones_concepto=?, peso_fino=? WHERE id=?`,
      [cantidad_gramos, observaciones || null, observaciones_acta || null, observaciones_concepto || null, peso_fino || null, id]
    );
    await logAudit('recepcion_oro', id, 'UPDATE', usuario_id, antes, {
      cantidad_gramos,
      observaciones,
      observaciones_acta,
      observaciones_concepto,
      peso_fino,
    });

    if (parseFloat(antes.cantidad_gramos) !== parseFloat(cantidad_gramos)) {
      await syncHistoricalData(1, antes.cantidad_gramos, 'SUB');
      await syncHistoricalData(1, cantidad_gramos, 'ADD');
    }

    res.json({ success: true, message: 'Acta actualizada' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/oro/:id', async (req, res) => {
  const id = req.params.id;
  const usuario_id = req.body?.usuario_id;
  try {
    const [[antes]] = await db.query('SELECT numero_acta, cantidad_gramos, eliminado FROM recepcion_oro WHERE id=?', [id]);
    if (!antes) {
      return res.status(404).json({ success: false, error: 'Acta no encontrada' });
    }
    if (antes.eliminado) {
      return res.status(400).json({ success: false, error: 'El acta ya se encuentra anulada' });
    }

    await db.query('UPDATE recepcion_oro SET eliminado=1, motivo_eliminacion=? WHERE id=?', ['Anulado por el usuario', id]);
    await logAudit('recepcion_oro', id, 'SOFT_DELETE', usuario_id, antes, {
      eliminado: true,
      motivo: 'Anulado por el usuario',
    });
    if (antes.cantidad_gramos) {
      await syncHistoricalData(1, antes.cantidad_gramos, 'SUB');
    }

    res.json({ success: true, message: 'Acta anulada' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
