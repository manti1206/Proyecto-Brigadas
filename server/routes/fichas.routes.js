const express = require('express');
const db = require('../db');

const router = express.Router();

// GET: Todas las fichas activas para el estado global / dashboard
router.get('/fichas', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM fichas_caracterizacion WHERE activo = 1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Empresas filtradas por área y sector (para el selector)
router.get('/fichas-empresas', async (req, res) => {
  const { area_id, sector_id } = req.query;
  try {
    let query = `
      SELECT e.*, s.nombre as sector_nombre, a.nombre as area_nombre
      FROM empresas e
      JOIN sectores s ON e.sector_id = s.id
      JOIN areas a ON s.area_id = a.id
      WHERE e.activo = 1
    `;
    const params = [];
    if (sector_id) {
      query += ' AND e.sector_id = ?';
      params.push(sector_id);
    } else if (area_id) {
      query += ' AND s.area_id = ?';
      params.push(area_id);
    }
    query += ' ORDER BY e.nombre ASC';
    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Ficha de una empresa específica (con molinos e imágenes)
router.get('/fichas/:empresa_id', async (req, res) => {
  const { empresa_id } = req.params;
  try {
    const [[ficha]] = await db.query(
      'SELECT * FROM fichas_caracterizacion WHERE empresa_id = ? AND activo = 1 LIMIT 1',
      [empresa_id]
    );
    if (!ficha) return res.json({ success: true, data: null });

    const [molinos] = await db.query(
      'SELECT * FROM molinos_empresa WHERE ficha_id = ?',
      [ficha.id]
    );
    const [imagenes] = await db.query(
      'SELECT id, empresa_id, ficha_id, titulo, descripcion, fecha_inspeccion, creado_en FROM imagenes_inspeccion_empresa WHERE empresa_id = ? ORDER BY fecha_inspeccion DESC',
      [empresa_id]
    );
    res.json({ success: true, data: { ...ficha, molinos, imagenes } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Crear o actualizar ficha de caracterización (upsert)
router.post('/fichas', async (req, res) => {
  const {
    empresa_id, plan_arrime_monto, plan_arrime_moneda, plan_arrime_descripcion,
    tiene_deuda, deuda_monto, deuda_descripcion,
    combustible_gasolina_litros, combustible_diesel_litros,
    coordenada_este, coordenada_norte, observaciones, molinos,
  } = req.body;

  if (!empresa_id) {
    return res.status(400).json({ success: false, error: 'empresa_id es obligatorio' });
  }

  const hasDebt = Boolean(tiene_deuda);
  const safeDeudaMonto = hasDebt ? (deuda_monto || 0) : 0;
  const safeDeudaDescripcion = hasDebt ? (deuda_descripcion || null) : null;

  try {
    const [[existing]] = await db.query(
      'SELECT id FROM fichas_caracterizacion WHERE empresa_id = ? AND activo = 1',
      [empresa_id]
    );

    let fichaId;
    if (existing) {
      fichaId = existing.id;
      await db.query(
        `UPDATE fichas_caracterizacion SET
          plan_arrime_monto=?, plan_arrime_moneda=?, plan_arrime_descripcion=?,
          tiene_deuda=?, deuda_monto=?, deuda_descripcion=?,
          combustible_gasolina_litros=?, combustible_diesel_litros=?,
          coordenada_este=?, coordenada_norte=?, observaciones=?
         WHERE id=?`,
        [
          plan_arrime_monto || 0, plan_arrime_moneda || 'USD', plan_arrime_descripcion || null,
          hasDebt ? 1 : 0, safeDeudaMonto, safeDeudaDescripcion,
          combustible_gasolina_litros || 0, combustible_diesel_litros || 0,
          coordenada_este || null, coordenada_norte || null, observaciones || null, fichaId,
        ]
      );
    } else {
      const [result] = await db.query(
        `INSERT INTO fichas_caracterizacion
          (empresa_id, plan_arrime_monto, plan_arrime_moneda, plan_arrime_descripcion,
           tiene_deuda, deuda_monto, deuda_descripcion,
           combustible_gasolina_litros, combustible_diesel_litros,
           coordenada_este, coordenada_norte, observaciones)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          empresa_id, plan_arrime_monto || 0, plan_arrime_moneda || 'USD', plan_arrime_descripcion || null,
          hasDebt ? 1 : 0, safeDeudaMonto, safeDeudaDescripcion,
          combustible_gasolina_litros || 0, combustible_diesel_litros || 0,
          coordenada_este || null, coordenada_norte || null, observaciones || null,
        ]
      );
      fichaId = result.insertId;
    }

    if (molinos && Array.isArray(molinos)) {
      await db.query('DELETE FROM molinos_empresa WHERE ficha_id = ?', [fichaId]);
      for (const m of molinos) {
        if (m.tipo_molino && m.cantidad > 0) {
          await db.query(
            'INSERT INTO molinos_empresa (ficha_id, tipo_molino, cantidad, observaciones) VALUES (?,?,?,?)',
            [fichaId, m.tipo_molino, m.cantidad, m.observaciones || null]
          );
        }
      }
    }

    res.json({ success: true, id: fichaId, message: 'Ficha guardada correctamente' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST: Agregar imagen de inspección a una empresa
router.post('/fichas/:empresa_id/imagenes', async (req, res) => {
  const { empresa_id } = req.params;
  const { ficha_id, titulo, descripcion, imagen_base64, fecha_inspeccion } = req.body;

  if (!imagen_base64 || !fecha_inspeccion) {
    return res.status(400).json({ success: false, error: 'imagen_base64 y fecha_inspeccion son obligatorios' });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO imagenes_inspeccion_empresa (empresa_id, ficha_id, titulo, descripcion, imagen_base64, fecha_inspeccion)
       VALUES (?,?,?,?,?,?)`,
      [empresa_id, ficha_id || null, titulo || 'Inspección', descripcion || null, imagen_base64, fecha_inspeccion]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET: Imagen específica (con base64)
router.get('/fichas-imagen/:imagen_id', async (req, res) => {
  try {
    const [[img]] = await db.query(
      'SELECT * FROM imagenes_inspeccion_empresa WHERE id = ?',
      [req.params.imagen_id]
    );
    if (!img) return res.status(404).json({ success: false, error: 'No encontrada' });
    res.json({ success: true, data: img });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE: Eliminar imagen de inspección
router.delete('/fichas-imagen/:imagen_id', async (req, res) => {
  try {
    await db.query('DELETE FROM imagenes_inspeccion_empresa WHERE id = ?', [req.params.imagen_id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
