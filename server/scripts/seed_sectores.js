const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto'
};

// The 6 original sectors derived from seed_empresas.js
const sectoresOriginales = [
  { codigo: 'SEC-001', nombre: 'GUARICHE' },
  { codigo: 'SEC-002', nombre: 'CERRO LA UNION' },
  { codigo: 'SEC-003', nombre: 'EL TRIUNFO' },
  { codigo: 'SEC-004', nombre: 'EL MANTECO' },
  { codigo: 'SEC-005', nombre: 'CAMPANERO' },
  { codigo: 'SEC-006', nombre: 'Upata 1' }
];

async function main() {
  const c = await mysql.createConnection(DB);
  console.log('✅ Conectado a:', DB.database);

  // Intentar crear la tabla por si de casualidad también se borró (no debería, pero por si acaso)
  await c.query(`
    CREATE TABLE IF NOT EXISTS sectores (
      id INT AUTO_INCREMENT PRIMARY KEY,
      codigo VARCHAR(20) UNIQUE,
      nombre VARCHAR(100) NOT NULL,
      activo BOOLEAN DEFAULT TRUE
    ) ENGINE=InnoDB
  `);

  // Asegurar que si vaciamos, se reinicie el auto-incremento
  // Si las unidades de producción u otras tablas dependían de estos sectores, vaciar causaría un error 
  // de foreign key, por eso hacemos IGNORE / ON DUPLICATE, o preguntamos si hace falta vaciar.
  // Dado que el usuario borró los sectores, asumimos que no hay choques graves, o insertamos.

  console.log('📋 Insertando sectores borrados...');

  let insertados = 0;
  for (const s of sectoresOriginales) {
    try {
      // Insertar el sector. Si ya existe un código igual, no lo duplicamos.
      await c.query(
        'INSERT IGNORE INTO sectores (codigo, nombre, activo) VALUES (?, ?, ?)',
        [s.codigo, s.nombre, 1]
      );
      console.log(`  ✔ Sector "${s.nombre}" insertado o ya existía.`);
      insertados++;
    } catch (err) {
      console.error(`  ❌ Error insertando sector "${s.nombre}":`, err.message);
    }
  }

  console.log(`\n✅ Proceso de sectores finalizado (${insertados} procesados).`);
  c.destroy();
  process.exit(0);
}

main().catch(err => { console.error('❌ Error general:', err.message); process.exit(1); });
