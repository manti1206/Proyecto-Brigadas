const express = require('express');
const db = require('../db');
const { logAudit } = require('../services/auditService');
const { syncHistoricalData } = require('../services/historicoService');

const router = express.Router();

router.get('/recepcion-planta/next-correlative', async (req, res) => {
  try {
    const { planta_id } = req.query;
    const year = new Date().getFullYear();

    let query = 'SELECT COUNT(*) as total FROM recepcion_planta r WHERE (YEAR(r.fecha_operacion_real) = ? OR YEAR(r.fecha_registro_sistema) = ?)';
    const params = [year, year];

    if (planta_id) {
      query += ' AND r.planta_id = ?';
      params.push(planta_id);
    }

    const [[count]] = await db.query(query, params);
    const next = (count.total || 0) + 1;
    res.json({ success: true, correlative: next });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/recepcion-planta', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT rp.*,
             p.nombre as planta_nombre,
             p.rif as planta_rif,
             p.responsable_nombre as planta_resp_nombre,
             p.responsable_cedula as planta_resp_cedula,
             u.username as receptor_username,
             c.nombre as controlador_nombre,
             c.cedula as controlador_cedula
      FROM recepcion_planta rp
      LEFT JOIN plantas p ON rp.planta_id = p.id
      LEFT JOIN usuarios u ON rp.usuario_receptor_id = u.id
      LEFT JOIN controladores_campo c ON rp.controlador_id = c.id
      ORDER BY rp.id DESC
    `);

    const [allDetails] = await db.query('SELECT * FROM recepcion_planta_detalles ORDER BY item_numero ASC');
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

router.post('/recepcion-planta', async (req, res) => {
  const {
    numero_acta, planta_id, controlador_id, usuario_receptor_id, cantidad_gramos,
    observaciones, observaciones_acta, observaciones_concepto, peso_fino, foto_balanza, detalles,
  } = req.body;

  if (!numero_acta || !planta_id || !cantidad_gramos || !foto_balanza) {
    return res.status(400).json({
      success: false,
      error: 'Faltan campos obligatorios (Número de Acta, Planta, Gramos o Foto)',
    });
  }

  if (isNaN(parseFloat(cantidad_gramos)) || parseFloat(cantidad_gramos) <= 0) {
    return res.status(400).json({
      success: false,
      error: 'La cantidad de gramos debe ser un número mayor a cero',
    });
  }

  try {
    const [[plantaObj]] = await db.query('SELECT nombre FROM plantas WHERE id = ?', [planta_id]);
    const plantaName = plantaObj ? plantaObj.nombre.toUpperCase() : 'PLANTA';

    const year = new Date().getFullYear();
    const [[countInfo]] = await db.query(
      'SELECT COUNT(*) as total FROM recepcion_planta WHERE planta_id = ? AND (YEAR(fecha_operacion_real) = ? OR YEAR(fecha_registro_sistema) = ?)',
      [planta_id, year, year]
    );

    let nextCorrelative = (countInfo.total || 0) + 1;
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    let newId;
    let final_numero_acta = numero_acta;
    let maxRetries = 10;

    while (maxRetries > 0) {
      final_numero_acta = `CVM-GGP-GPM-PLANTA-${plantaName.replace(/\s+/g, '-')}-AE-${String(nextCorrelative).padStart(4, '0')}-${month}/${year}`;
      try {
        const [result] = await db.query(
          `INSERT INTO recepcion_planta (numero_acta, planta_id, controlador_id, usuario_receptor_id, cantidad_gramos,
           observaciones, observaciones_acta, observaciones_concepto, peso_fino, url_foto_balanza, fecha_operacion_real)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
          [
            final_numero_acta, planta_id, controlador_id || null, usuario_receptor_id || 1, cantidad_gramos,
            observaciones || null, observaciones_acta || null, observaciones_concepto || null,
            peso_fino || null, foto_balanza,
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
            `INSERT INTO recepcion_planta_detalles (recepcion_id, item_numero, cantidad_piezas, peso_bruto, tipo_ley, peso_fino, observaciones_concepto)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [newId, i + 1, d.piezas || '1', d.bruto || 0, d.ley || null, d.fino || null, d.concepto || null]
          )
        )
      );
    }

    await Promise.all([
      logAudit('recepcion_planta', newId, 'INSERT', usuario_receptor_id, null, {
        numero_acta: final_numero_acta,
        cantidad_gramos,
        planta_id,
      }),
      syncHistoricalData(2, cantidad_gramos, 'ADD'),
    ]);

    res.json({ success: true, message: 'Acta registrada', id: newId, numero_acta: final_numero_acta });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/recepcion-planta/:id', async (req, res) => {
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
      'SELECT cantidad_gramos, observaciones, observaciones_acta, observaciones_concepto, peso_fino FROM recepcion_planta WHERE id=?',
      [id]
    );
    if (!antes) {
      return res.status(404).json({ success: false, error: 'Acta de planta no encontrada' });
    }

    await db.query(
      `UPDATE recepcion_planta SET cantidad_gramos=?, observaciones=?, observaciones_acta=?, observaciones_concepto=?, peso_fino=? WHERE id=?`,
      [cantidad_gramos, observaciones || null, observaciones_acta || null, observaciones_concepto || null, peso_fino || null, id]
    );
    await logAudit('recepcion_planta', id, 'UPDATE', usuario_id, antes, {
      cantidad_gramos,
      observaciones,
      observaciones_acta,
      observaciones_concepto,
      peso_fino,
    });

    if (parseFloat(antes.cantidad_gramos) !== parseFloat(cantidad_gramos)) {
      await syncHistoricalData(2, antes.cantidad_gramos, 'SUB');
      await syncHistoricalData(2, cantidad_gramos, 'ADD');
    }

    res.json({ success: true, message: 'Acta actualizada' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/recepcion-planta/:id', async (req, res) => {
  const id = req.params.id;
  const usuario_id = req.body?.usuario_id;
  try {
    const [[antes]] = await db.query('SELECT numero_acta, cantidad_gramos, eliminado FROM recepcion_planta WHERE id=?', [id]);
    if (!antes) {
      return res.status(404).json({ success: false, error: 'Acta de planta no encontrada' });
    }
    if (antes.eliminado) {
      return res.status(400).json({ success: false, error: 'El acta de planta ya se encuentra anulada' });
    }

    await db.query('UPDATE recepcion_planta SET eliminado=1, motivo_eliminacion=? WHERE id=?', ['Anulado por el usuario', id]);
    await logAudit('recepcion_planta', id, 'SOFT_DELETE', usuario_id, antes, {
      eliminado: true,
      motivo: 'Anulado por el usuario',
    });
    if (antes.cantidad_gramos) {
      await syncHistoricalData(2, antes.cantidad_gramos, 'SUB');
    }

    res.json({ success: true, message: 'Acta anulada' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
