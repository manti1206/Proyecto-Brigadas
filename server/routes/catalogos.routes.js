const express = require('express');
const db = require('../db');

const router = express.Router();

// --- ÁREAS ---
router.get('/areas', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM areas WHERE activo=1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/areas', async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) return res.status(400).json({ success: false, error: 'El nombre es obligatorio' });
  try {
    const [result] = await db.query('INSERT INTO areas (nombre, activo) VALUES (?, 1)', [nombre.toUpperCase()]);
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/areas/:id', async (req, res) => {
  const { nombre } = req.body;
  if (!nombre) return res.status(400).json({ success: false, error: 'El nombre es obligatorio' });
  try {
    await db.query('UPDATE areas SET nombre=? WHERE id=?', [nombre.toUpperCase(), req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/areas/:id', async (req, res) => {
  try {
    await db.query('UPDATE areas SET activo=0 WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- SECTORES ---
router.get('/sectores', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sectores WHERE activo=1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/sectores', async (req, res) => {
  const { nombre, codigo, area_id } = req.body;
  if (!nombre || !area_id) return res.status(400).json({ success: false, error: 'Nombre y área son obligatorios' });
  try {
    const [result] = await db.query(
      'INSERT INTO sectores (nombre, codigo, area_id, activo) VALUES (?, ?, ?, 1)',
      [nombre.toUpperCase(), codigo || null, area_id]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/sectores/:id', async (req, res) => {
  const { nombre, codigo, area_id } = req.body;
  if (!nombre || !area_id) return res.status(400).json({ success: false, error: 'Nombre y área son obligatorios' });
  try {
    await db.query(
      'UPDATE sectores SET nombre=?, codigo=?, area_id=? WHERE id=?',
      [nombre.toUpperCase(), codigo || null, area_id, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/sectores/:id', async (req, res) => {
  try {
    await db.query('UPDATE sectores SET activo=0 WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- EMPRESAS ALIADAS ---
router.get('/empresas', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT e.*, s.nombre as sector_nombre
      FROM empresas e
      JOIN sectores s ON e.sector_id = s.id
      WHERE e.activo=1
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/empresas', async (req, res) => {
  const { nombre, rif, responsable_nombre, responsable_cedula, sector_id } = req.body;
  if (!nombre || !rif || !responsable_nombre || !responsable_cedula || !sector_id) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO empresas (nombre, rif, responsable_nombre, responsable_cedula, sector_id) VALUES (?, ?, ?, ?, ?)',
      [nombre, rif, responsable_nombre, responsable_cedula, sector_id]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/empresas/:id', async (req, res) => {
  const { nombre, rif, responsable_nombre, responsable_cedula, sector_id } = req.body;
  try {
    await db.query(
      'UPDATE empresas SET nombre=?, rif=?, responsable_nombre=?, responsable_cedula=?, sector_id=? WHERE id=?',
      [nombre, rif, responsable_nombre, responsable_cedula, sector_id, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/empresas/:id', async (req, res) => {
  try {
    await db.query('UPDATE empresas SET activo=0 WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- UNIDADES DE PRODUCCIÓN ---
router.get('/unidades', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM unidades_produccion WHERE activo=1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- CONTROLADORES DE CAMPO ---
router.get('/controladores', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM controladores_campo WHERE activo=1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/controladores', async (req, res) => {
  const { nombre, cedula, area_id } = req.body;
  if (!nombre || !cedula || !area_id) {
    return res.status(400).json({ success: false, error: 'Nombre, cédula y área son obligatorios' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO controladores_campo (nombre, cedula, area_id, activo) VALUES (?, ?, ?, 1)',
      [nombre.toUpperCase(), cedula, area_id]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/controladores/:id', async (req, res) => {
  const { nombre, cedula, area_id } = req.body;
  if (!nombre || !cedula || !area_id) {
    return res.status(400).json({ success: false, error: 'Nombre, cédula y área son obligatorios' });
  }
  try {
    await db.query(
      'UPDATE controladores_campo SET nombre=?, cedula=?, area_id=? WHERE id=?',
      [nombre.toUpperCase(), cedula, area_id, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/controladores/:id', async (req, res) => {
  try {
    await db.query('UPDATE controladores_campo SET activo=0 WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// --- PLANTAS ---
router.get('/plantas', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM plantas WHERE activo=1');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/plantas', async (req, res) => {
  const { nombre, rif, responsable_nombre, responsable_cedula } = req.body;
  if (!nombre || !rif || !responsable_nombre || !responsable_cedula) {
    return res.status(400).json({ success: false, error: 'Faltan campos obligatorios' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO plantas (nombre, rif, responsable_nombre, responsable_cedula) VALUES (?, ?, ?, ?)',
      [nombre.toUpperCase(), rif, responsable_nombre, responsable_cedula]
    );
    res.json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.put('/plantas/:id', async (req, res) => {
  const { nombre, rif, responsable_nombre, responsable_cedula } = req.body;
  try {
    await db.query(
      'UPDATE plantas SET nombre=?, rif=?, responsable_nombre=?, responsable_cedula=? WHERE id=?',
      [nombre.toUpperCase(), rif, responsable_nombre, responsable_cedula, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.delete('/plantas/:id', async (req, res) => {
  try {
    await db.query('UPDATE plantas SET activo=0 WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
