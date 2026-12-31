const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto'
};

const controladores = [
  { nombre: 'CONTROLADOR DEMO 1', cedula: 'V-00000001', area_nombre: 'EL MANTECO' },
  { nombre: 'CONTROLADOR DEMO 2', cedula: 'V-00000002', area_nombre: 'UPATA' },
  { nombre: 'CONTROLADOR DEMO 3', cedula: 'V-00000003', area_nombre: 'GUASIPATI' },
  { nombre: 'CONTROLADOR DEMO 4', cedula: 'V-00000004', area_nombre: 'GUASIPATI' },
  { nombre: 'CONTROLADOR DEMO 5', cedula: 'V-00000005', area_nombre: 'GUASIPATI' },
  { nombre: 'CONTROLADOR DEMO 6', cedula: 'V-00000006', area_nombre: 'EL DORADO' }
];

async function main() {
  const c = await mysql.createConnection(DB);
  console.log('✅ Conectado a:', DB.database);

  console.log('📋 Insertando/Actualizando controladores...');

  for (const ctrl of controladores) {
    try {
      // Get area ID
      const [areas] = await c.query('SELECT id FROM areas WHERE nombre = ?', [ctrl.area_nombre]);
      if (areas.length === 0) {
        console.error(`  ❌ No se encontró el área "${ctrl.area_nombre}" para ${ctrl.nombre}`);
        continue;
      }
      const areaId = areas[0].id;

      // Insert or update
      await c.query(`
        INSERT INTO controladores_campo (nombre, cedula, area_id, activo)
        VALUES (?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE area_id = VALUES(area_id), activo = 1
      `, [ctrl.nombre, ctrl.cedula, areaId]);

      console.log(`  ✔ Controlador "${ctrl.nombre}" -> Área: "${ctrl.area_nombre}"`);
    } catch (err) {
      console.error(`  ❌ Error con "${ctrl.nombre}":`, err.message);
    }
  }

  console.log(`\n✅ Proceso finalizado.`);
  c.destroy();
  process.exit(0);
}

main().catch(err => { console.error('❌ Error general:', err.message); process.exit(1); });
