const express = require('express');
const db = require('../db');
const { logAudit } = require('../services/auditService');

const router = express.Router();

// --- INVENTARIO E INSUMOS ---
router.get('/insumos', async (_req, res) => {
  try {
    const [catalogo] = await db.query(`
      SELECT c.*,
             COALESCE(
               (SELECT SUM(CASE WHEN m.tipo_movimiento = 'ENTRADA' THEN m.cantidad ELSE -m.cantidad END)
                FROM movimientos_insumos m WHERE m.insumo_id = c.id AND m.eliminado = 0), 0) AS stock_actual
      FROM catalogo_insumos c
    `);
    res.json({ success: true, data: catalogo });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/movimientos', async (_req, res) => {
  try {
    const [movimientos] = await db.query(`
      SELECT m.*, c.descripcion as insumo_nombre, s.nombre as sector_nombre, c.codigo
      FROM movimientos_insumos m
      LEFT JOIN catalogo_insumos c ON m.insumo_id = c.id
      LEFT JOIN sectores s ON m.sector_destino_id = s.id
      WHERE m.eliminado = 0
      ORDER BY m.id DESC LIMIT 50
    `);
    res.json({ success: true, data: movimientos });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/movimientos', async (req, res) => {
  const { insumo_id, sector_destino_id, tipo_movimiento, cantidad, usuario_registro_id } = req.body;

  if (!insumo_id || !tipo_movimiento || !cantidad) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios (Insumo, Tipo o Cantidad)' });
  }

  if (isNaN(parseFloat(cantidad)) || parseFloat(cantidad) <= 0) {
    return res.status(400).json({ success: false, error: 'La cantidad debe ser un número positivo' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO movimientos_insumos (insumo_id, sector_destino_id, tipo_movimiento, cantidad, usuario_registro_id, fecha_operacion_real)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [insumo_id, sector_destino_id || 1, tipo_movimiento, cantidad, usuario_registro_id || 1]
    );
    const newId = result.insertId;
    await logAudit('movimientos_insumos', newId, 'INSERT', usuario_registro_id, null, {
      insumo_id,
      sector_destino_id: sector_destino_id || 1,
      tipo_movimiento,
      cantidad,
    });
    res.json({ success: true, message: 'Movimiento registrado', id: newId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- COMBUSTIBLE ---
router.get('/combustible', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, s.nombre as sector_nombre, a.nombre as area_nombre
      FROM despacho_combustible d
      LEFT JOIN sectores s ON d.sector_id = s.id
      LEFT JOIN areas a ON s.area_id = a.id
      WHERE d.eliminado = 0
      ORDER BY d.id DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/combustible', async (req, res) => {
  const num_guia = 'GUIA-' + Date.now();
  const { sector_id, vehiculo_equipo, cantidad_litros, usuario_despacho_id } = req.body;

  if (!sector_id || !vehiculo_equipo || !cantidad_litros) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios (Sector, Equipo o Litros)' });
  }

  if (isNaN(parseFloat(cantidad_litros)) || parseFloat(cantidad_litros) <= 0) {
    return res.status(400).json({ success: false, error: 'La cantidad de litros debe ser un número positivo' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO despacho_combustible (numero_guia, sector_id, vehiculo_equipo, cantidad_litros, fecha_operacion_real, usuario_despacho_id)
       VALUES (?, ?, ?, ?, NOW(), ?)`,
      [num_guia, sector_id, vehiculo_equipo, cantidad_litros, usuario_despacho_id || 1]
    );
    const newId = result.insertId;
    await logAudit('despacho_combustible', newId, 'INSERT', usuario_despacho_id, null, {
      sector_id,
      vehiculo_equipo,
      cantidad_litros,
      num_guia,
    });
    res.json({ success: true, message: 'Despacho registrado', id: newId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- INSPECCIONES ---
router.get('/inspecciones', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, s.nombre as sector_nombre, a.nombre as area_nombre, u.username as inspector_username
      FROM bitacora_inspecciones b
      LEFT JOIN sectores s ON b.sector_id = s.id
      LEFT JOIN areas a ON s.area_id = a.id
      LEFT JOIN usuarios u ON b.usuario_inspector_id = u.id
      WHERE b.eliminado = 0
      ORDER BY b.id DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/inspecciones', async (req, res) => {
  const { sector_id, hallazgos_observaciones, usuario_inspector_id, tipo_registro } = req.body;

  if (!sector_id || !hallazgos_observaciones) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios (Sector o Hallazgos)' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO bitacora_inspecciones (sector_id, usuario_inspector_id, fecha_inspeccion, tipo_registro, hallazgos_observaciones, url_documento_adjunto)
       VALUES (?, ?, NOW(), ?, ?, 'N/A')`,
      [sector_id, usuario_inspector_id || 1, tipo_registro || 'INSPECCION_SEGURIDAD', hallazgos_observaciones]
    );
    const newId = result.insertId;
    await logAudit('bitacora_inspecciones', newId, 'INSERT', usuario_inspector_id, null, {
      sector_id,
      tipo_registro: tipo_registro || 'INSPECCION_SEGURIDAD',
      hallazgos_observaciones,
    });
    res.json({ success: true, message: 'Inspección registrada', id: newId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
