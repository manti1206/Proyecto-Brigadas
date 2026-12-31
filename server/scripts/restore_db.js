/**
 * restore_db_final.js — Restauración definitiva incluyendo ALTER TABLE en areas
 */
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const DB = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'proyecto'
};

async function main() {
  const c = await mysql.createConnection(DB);
  console.log('✅ Conectado a:', DB.database);
  await c.query('SET FOREIGN_KEY_CHECKS = 0');

  // =========================================================
  // PASO 1: Limpiar y restructurar tabla AREAS
  // Necesitamos: id, nombre, activo (solo eso)
  // Actualmente tiene: id, sector_id (NOT NULL), codigo (UNIQUE), nombre, 
  //                    responsable_nombre, responsable_cedula, activo, empresa_responsable
  // =========================================================
  console.log('\n=== PASO 1: Reestructurando tabla areas ===');
  
  // DROP columnas que no pertenecen a areas en el sistema original
  const [cols] = await c.query('SHOW COLUMNS FROM areas');
  const colNames = cols.map(col => col.Field);
  
  // Quitar sector_id si existe (primero hay que quitarle el NOT NULL o dropearlo)
  if (colNames.includes('sector_id')) {
    // Modificar sector_id para permitir NULL primero
    await c.query('ALTER TABLE areas MODIFY COLUMN sector_id INT(11) NULL DEFAULT NULL');
    console.log('  ✅ sector_id en areas cambiado a NULLable');
  }
  if (colNames.includes('codigo')) {
    // Quitar UNIQUE constraint de codigo en areas (no debe tenerlo)
    // Averiguar el nombre del indice
    const [indices] = await c.query('SHOW INDEX FROM areas WHERE Column_name = "codigo"');
    for (const idx of indices) {
      if (idx.Key_name !== 'PRIMARY') {
        await c.query('ALTER TABLE areas DROP INDEX `' + idx.Key_name + '`');
        console.log('  ✅ Índice ' + idx.Key_name + ' eliminado de areas.codigo');
      }
    }
  }
  
  // TRUNCAR areas
  await c.query('TRUNCATE TABLE areas');
  console.log('  ✅ areas truncada');

  // Insertar las 7 áreas geográficas reales
  const areas = [
    [1, 'UPATA'],
    [2, 'EL MANTECO'],
    [3, 'GUASIPATI'],
    [4, 'CALLAO A'],
    [5, 'CALLAO B'],
    [6, 'TUMEREMO'],
    [7, 'EL DORADO']
  ];
  
  for (const [id, nombre] of areas) {
    try {
      // Solo insertar los campos necesarios, el resto queda NULL
      await c.query('INSERT INTO areas (id, nombre, activo) VALUES (?, ?, 1)', [id, nombre]);
      console.log('  ✅ Área:', nombre, '(id=' + id + ')');
    } catch (err) {
      console.error('  ❌ Área:', nombre, ':', err.message);
    }
  }

  // =========================================================
  // PASO 2: Restaurar SECTORES (puntos de control)
  // =========================================================
  console.log('\n=== PASO 2: Restaurando sectores ===');
  await c.query('TRUNCATE TABLE sectores');
  
  const sectores = [
    ['SEC-001', 'GUARICHE',       1],  // area_id=1 UPATA
    ['SEC-002', 'CERRO LA UNION', 2],  // area_id=2 EL MANTECO
    ['SEC-003', 'EL TRIUNFO',     2],  // area_id=2 EL MANTECO
    ['SEC-004', 'EL MANTECO',     2],  // area_id=2 EL MANTECO
    ['SEC-005', 'CAMPANERO',      3],  // area_id=3 GUASIPATI
    ['SEC-006', 'UPATA 1',        1],  // area_id=1 UPATA
  ];
  
  for (const [codigo, nombre, area_id] of sectores) {
    try {
      await c.query('INSERT INTO sectores (codigo, nombre, area_id, activo) VALUES (?, ?, ?, 1)', [codigo, nombre, area_id]);
      console.log('  ✅ Sector:', nombre, '-> Area id=' + area_id);
    } catch (err) {
      console.error('  ❌ Sector:', nombre, ':', err.message);
    }
  }

  // =========================================================
  // PASO 3: Restaurar CONTROLADORES
  // area_id apunta ahora a la nueva tabla areas correcta
  // =========================================================
  console.log('\n=== PASO 3: Restaurando controladores ===');
  
  const controladores = [
    ['CONTROLADOR DEMO 1', 'V-00000001', 2],
    ['CONTROLADOR DEMO 2', 'V-00000002', 1],
    ['CONTROLADOR DEMO 3', 'V-00000003', 3],
    ['CONTROLADOR DEMO 4', 'V-00000004', 3],
    ['CONTROLADOR DEMO 5', 'V-00000005', 3],
    ['CONTROLADOR DEMO 6', 'V-00000006', 7],
  ];
  
  for (const [nombre, cedula, area_id] of controladores) {
    try {
      await c.query(`
        INSERT INTO controladores_campo (nombre, cedula, area_id, activo) VALUES (?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE area_id = VALUES(area_id), activo = 1, nombre = VALUES(nombre)
      `, [nombre, cedula, area_id]);
      console.log('  ✅', nombre, '-> area_id:', area_id);
    } catch (err) {
      console.error('  ❌', nombre, ':', err.message);
    }
  }

  // =========================================================
  // PASO 4: Corregir empresas con sector_id inválido
  // Las empresas que tenían sector_id=7,8,9,10 (viejos sectores/puntos sin área)
  // Las mapeamos a los nuevos sectores correctos
  // =========================================================
  console.log('\n=== PASO 4: Corrigiendo empresas ===');
  
  // EL DORADO -> no hay sector para el dorado, usar sector_id=1 (GUARICHE UP) o crear uno
  // sector_id=7 -> empresa "EL DORADO" -> no existe sector para el dorado, asignamos sector EL MANTECO (4)
  // sector_id=8 -> empresa Guariche -> sector_id=1 (GUARICHE)
  // sector_id=9 -> empresa Cerro Unión -> sector_id=2 (CERRO LA UNION)
  // sector_id=10 -> empresa El Triunfo -> sector_id=3 (EL TRIUNFO)
  
  const mappings = [
    { old_sector_id: 7,  new_sector_id: 4 }, // EL DORADO -> EL MANTECO sector
    { old_sector_id: 8,  new_sector_id: 1 }, // Guariche empresa -> GUARICHE sector
    { old_sector_id: 9,  new_sector_id: 2 }, // Cerro Unión empresa -> CERRO LA UNION sector
    { old_sector_id: 10, new_sector_id: 3 }, // El Triunfo empresa -> EL TRIUNFO sector
    { old_sector_id: 11, new_sector_id: 4 }, // -> EL MANTECO sector
    { old_sector_id: 12, new_sector_id: 5 }, // -> CAMPANERO sector
    { old_sector_id: 13, new_sector_id: 6 }, // -> UPATA 1 sector
  ];
  
  for (const m of mappings) {
    const [updated] = await c.query(
      'UPDATE empresas SET sector_id = ? WHERE sector_id = ?',
      [m.new_sector_id, m.old_sector_id]
    );
    if (updated.affectedRows > 0) {
      console.log('  ✅ Empresas con sector_id=' + m.old_sector_id + ' -> cambiadas a sector_id=' + m.new_sector_id + ' (' + updated.affectedRows + ' filas)');
    }
  }

  // =========================================================
  // PASO 5: Corregir recepcion_oro con sector_id inválido
  // sector_id=2 en recepcion_oro apuntaba al viejo "sector EL MANTECO" (zona)
  // Ahora el sector EL MANTECO (punto de control) tiene id=4
  // =========================================================
  console.log('\n=== PASO 5: Verificando recepcion_oro ===');
  const [oroRows] = await c.query(`
    SELECT o.id, o.numero_acta, o.sector_id 
    FROM recepcion_oro o
    LEFT JOIN sectores s ON o.sector_id = s.id
    WHERE s.id IS NULL AND o.eliminado = 0
  `);
  
  if (oroRows.length > 0) {
    console.log('  ⚠️  Actas con sector_id inválido:', oroRows.length);
    // Para las actas que decían "EL MANTECO" (sector_id=2 viejo), cambiar a nuevo sector id=4
    await c.query("UPDATE recepcion_oro SET sector_id = 4 WHERE sector_id = 2 AND eliminado = 0");
    await c.query("UPDATE recepcion_oro SET sector_id = 1 WHERE sector_id = 1 AND eliminado = 0");
    console.log('  ✅ Actas corregidas');
  } else {
    console.log('  ✅ Todos los sector_id en recepcion_oro son válidos');
  }

  await c.query('SET FOREIGN_KEY_CHECKS = 1');

  // =========================================================
  // RESUMEN FINAL
  // =========================================================
  console.log('\n======= RESUMEN FINAL =======');
  const [fa] = await c.query('SELECT id, nombre FROM areas WHERE activo=1 ORDER BY id');
  console.log('\nÁREAS (' + fa.length + '):');
  fa.forEach(a => console.log('  id=' + a.id + ' ' + a.nombre));

  const [fs] = await c.query('SELECT id, codigo, nombre, area_id FROM sectores WHERE activo=1 ORDER BY id');
  console.log('\nSECTORES (' + fs.length + '):');
  fs.forEach(s => console.log('  id=' + s.id + ' [' + s.codigo + '] ' + s.nombre + ' -> area_id=' + s.area_id));

  const [fc] = await c.query('SELECT c.nombre, c.area_id, a.nombre as area_nombre FROM controladores_campo c LEFT JOIN areas a ON c.area_id = a.id WHERE c.activo=1 ORDER BY c.id');
  console.log('\nCONTROLADORES (' + fc.length + '):');
  fc.forEach(ct => console.log('  ' + ct.nombre + ' -> ' + (ct.area_nombre || '⚠️ AREA NULL')));

  const [fe] = await c.query('SELECT e.nombre, s.nombre as sector_nombre FROM empresas e LEFT JOIN sectores s ON e.sector_id = s.id WHERE e.activo=1 ORDER BY e.id');
  console.log('\nEMPRESAS (' + fe.length + '):');
  fe.forEach(e => console.log('  ' + e.nombre + ' -> sector: ' + (e.sector_nombre || '⚠️ INVÁLIDO')));

  const [foroCount] = await c.query('SELECT COUNT(*) as t FROM recepcion_oro WHERE eliminado=0');
  console.log('\nACTAS ORO activas:', foroCount[0].t);

  console.log('\n✅ Restauración completada exitosamente.');
  await c.destroy();
  process.exit(0);
}

main().catch(err => { console.error('❌ Error:', err.message, err.stack); process.exit(1); });
