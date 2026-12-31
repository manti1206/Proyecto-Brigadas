const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto'
});

async function migrateRecepcionOro() {
  try {
    console.log("Iniciando migración de 'recepcion_oro' para soportar múltiples ítems...");
    
    // 1. Crear tabla recepcion_oro_detalles
    await db.query(`
      CREATE TABLE IF NOT EXISTS recepcion_oro_detalles (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        recepcion_id BIGINT NOT NULL,
        item_numero INT NOT NULL,
        cantidad_piezas VARCHAR(100) NOT NULL,
        peso_bruto DECIMAL(10,2) NOT NULL,
        tipo_ley VARCHAR(50),
        peso_fino DECIMAL(10,2),
        observaciones_concepto VARCHAR(500),
        FOREIGN KEY (recepcion_id) REFERENCES recepcion_oro(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("Tabla 'recepcion_oro_detalles' verificada/creada.");

    // 2. Extraer todos los registros existentes para migrarlos
    const [recepciones] = await db.query('SELECT id, cantidad_gramos, peso_fino, observaciones_concepto FROM recepcion_oro');
    console.log(`Encontradas ${recepciones.length} recepciones para migrar detalles...`);

    // 3. Migrar datos existentes a la tabla detalles (Asumiendo 1 pieza por acta antigua)
    for (const acta of recepciones) {
      // Verificar si ya tiene detalles insertados (para que este script sea idempotente)
      const [detallesExistentes] = await db.query('SELECT id FROM recepcion_oro_detalles WHERE recepcion_id = ?', [acta.id]);
      
      if (detallesExistentes.length === 0) {
        await db.query(
          `INSERT INTO recepcion_oro_detalles (recepcion_id, item_numero, cantidad_piezas, peso_bruto, tipo_ley, peso_fino, observaciones_concepto)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [acta.id, 1, '1 PIEZA (MIGRACIÓN)', acta.cantidad_gramos, null, acta.peso_fino, acta.observaciones_concepto]
        );
      }
    }
    console.log("Migración de detalles completada con éxito.");
    process.exit(0);
  } catch (error) {
    console.error("Error durante la migración:", error);
    process.exit(1);
  }
}

migrateRecepcionOro();
