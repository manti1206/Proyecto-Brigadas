const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Backend is online' });
});

router.get('/dashboard', async (_req, res) => {
  try {
    const [recepciones] = await db.query(
      'SELECT SUM(cantidad_gramos) as totalOro, COUNT(*) as actasActivas FROM recepcion_oro WHERE eliminado=0'
    );
    const [deudas] = await db.query(
      'SELECT SUM(CASE WHEN tiene_deuda = 1 THEN deuda_monto ELSE 0 END) as totalDeuda FROM fichas_caracterizacion WHERE activo=1'
    );

    res.json({
      success: true,
      data: {
        totalOro: recepciones[0].totalOro || 0,
        actasActivas: recepciones[0].actasActivas || 0,
        totalDeuda: deudas[0].totalDeuda || 0,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/recaudacion-historico', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM recaudacion_historico');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/auditoria', async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT l.*, u.username as usuario_nombre
      FROM log_auditoria l
      LEFT JOIN usuarios u ON l.usuario_id = u.id
      ORDER BY l.id DESC LIMIT 200
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
