const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto'
};

// Datos ficticios de demostración por sector (sin datos personales)
const empresasPorSector = {
  'GUARICHE':       { nombre: 'Empresa Demo 1 C.A.', rif: 'J-00000001-0', responsable_nombre: 'Responsable Demo 1', responsable_cedula: 'V-00000001' },
  'CERRO LA UNION': { nombre: 'Empresa Demo 2 C.A.', rif: 'J-00000002-0', responsable_nombre: 'Responsable Demo 2', responsable_cedula: 'V-00000002' },
  'EL TRIUNFO':     { nombre: 'Empresa Demo 3 C.A.', rif: 'J-00000003-0', responsable_nombre: 'Responsable Demo 3', responsable_cedula: 'V-00000003' },
  'EL MANTECO':     { nombre: 'Empresa Demo 4 C.A.', rif: 'J-00000004-0', responsable_nombre: 'Responsable Demo 4', responsable_cedula: 'V-00000004' },
  'CAMPANERO':      { nombre: 'Empresa Demo 5 C.A.', rif: 'J-00000005-0', responsable_nombre: 'Responsable Demo 5', responsable_cedula: 'V-00000005' },
  'Upata 1':        { nombre: 'Empresa Demo 6 C.A.', rif: 'J-00000006-0', responsable_nombre: 'Responsable Demo 6', responsable_cedula: 'V-00000006' },
};

// Si el sector no tiene nombre específico, usar datos genéricos
function defaultEmpresa(sectorNombre, idx) {
  return {
    nombre: `Empresa Demo ${sectorNombre} C.A.`,
    rif: `J-0000${String(idx).padStart(4, '0')}-0`,
    responsable_nombre: `Responsable Demo ${idx}`,
    responsable_cedula: `V-${String(idx).padStart(8, '0')}`
  };
}

async function main() {
  const c = await mysql.createConnection(DB);
  console.log('✅ Conectado a:', DB.database);

  // 1. Crear tabla empresas (si no existe)
  await c.query(`
    CREATE TABLE IF NOT EXISTS empresas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(200) NOT NULL,
      rif VARCHAR(20) UNIQUE NOT NULL,
      responsable_nombre VARCHAR(150) NOT NULL,
      responsable_cedula VARCHAR(20) NOT NULL,
      sector_id INT NOT NULL,
      activo TINYINT(1) DEFAULT 1,
      FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB
  `);
  console.log('✅ Tabla empresas creada o ya existía.');

  // 2. Vaciar si ya tiene datos (para re-ejecutar limpio)
  await c.query('SET FOREIGN_KEY_CHECKS=0');
  await c.query('DELETE FROM empresas');
  await c.query('ALTER TABLE empresas AUTO_INCREMENT = 1');
  await c.query('SET FOREIGN_KEY_CHECKS=1');

  // 3. Obtener sectores actuales
  const [sectores] = await c.query('SELECT * FROM sectores WHERE activo=1');
  console.log(`📋 Sectores encontrados: ${sectores.length}`);

  let insertados = 0;
  for (let i = 0; i < sectores.length; i++) {
    const s = sectores[i];
    const e = empresasPorSector[s.nombre] || defaultEmpresa(s.nombre, i + 1);
    await c.query(
      'INSERT INTO empresas (nombre, rif, responsable_nombre, responsable_cedula, sector_id) VALUES (?, ?, ?, ?, ?)',
      [e.nombre, e.rif, e.responsable_nombre, e.responsable_cedula, s.id]
    );
    console.log(`  ✔ Sector "${s.nombre}" → Empresa: "${e.nombre}"`);
    insertados++;
  }

  console.log(`\n✅ ${insertados} empresas insertadas correctamente.`);
  c.destroy();
  process.exit(0);
}

main().catch(err => { console.error('❌ Error:', err.message); process.exit(1); });
