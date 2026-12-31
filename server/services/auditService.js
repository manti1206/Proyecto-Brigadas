const db = require('../db');

async function logAudit(tabla, registroId, accion, usuarioId, valoresAnteriores = null, valoresNuevos = null) {
  try {
    await db.query(
      `INSERT INTO log_auditoria (nombre_tabla, registro_id, accion, usuario_id, valores_anteriores, valores_nuevos)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        tabla,
        registroId,
        accion,
        usuarioId || 1,
        valoresAnteriores ? JSON.stringify(valoresAnteriores) : null,
        valoresNuevos ? JSON.stringify(valoresNuevos) : null,
      ]
    );
  } catch (err) {
    console.error('⚠️ Error escribiendo log de auditoría:', err.message);
  }
}

module.exports = { logAudit };
