const db = require('../db');

const MESES_NOMBRES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

async function syncHistoricalData(tipoUp, gramos, operacion = 'ADD') {
  try {
    const mesActual = MESES_NOMBRES[new Date().getMonth()];
    const cantidad = (parseFloat(gramos) || 0) * (operacion === 'ADD' ? 1 : -1);

    await db.query(
      `INSERT INTO recaudacion_historico (mes_hist, tipo_up, grs_recaudados)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE grs_recaudados = grs_recaudados + VALUES(grs_recaudados)`,
      [mesActual, tipoUp, cantidad]
    );
  } catch (err) {
    console.error('⚠️ Error sincronizando histórico:', err.message);
  }
}

module.exports = { MESES_NOMBRES, syncHistoricalData };
