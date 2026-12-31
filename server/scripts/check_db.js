const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function run() {
  const c = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'proyecto'
  });
  const [tables] = await c.query('SHOW TABLES');
  for (const row of tables) {
    const name = Object.values(row)[0];
    const [cols] = await c.query('DESCRIBE ' + name);
    console.log('=== ' + name + ' ===');
    cols.forEach(col => console.log('  ' + col.Field + ' | ' + col.Type + (col.Key ? ' [' + col.Key + ']' : '')));
  }
  // Also check key data
  const [areas] = await c.query('SELECT * FROM areas WHERE activo=1');
  console.log('\n=== AREAS DATA ===');
  areas.forEach(a => console.log('  id='+a.id+' nombre='+a.nombre));
  
  const [sectores] = await c.query('SELECT * FROM sectores WHERE activo=1');
  console.log('\n=== SECTORES DATA ===');
  sectores.forEach(s => console.log('  id='+s.id+' codigo='+s.codigo+' nombre='+s.nombre+' area_id='+s.area_id));
  
  const [ctrls] = await c.query('SELECT * FROM controladores_campo WHERE activo=1');
  console.log('\n=== CONTROLADORES DATA ===');
  ctrls.forEach(c2 => console.log('  id='+c2.id+' nombre='+c2.nombre+' cedula='+c2.cedula+' area_id='+c2.area_id));
  
  const [oros] = await c.query('SELECT id, numero_acta, sector_id, empresa_id FROM recepcion_oro LIMIT 5');
  console.log('\n=== ORO RECENT ===');
  oros.forEach(o => console.log('  id='+o.id+' acta='+o.numero_acta+' sector_id='+o.sector_id+' empresa_id='+o.empresa_id));

  await c.destroy();
  process.exit(0);
}
run().catch(e => { console.error('ERROR:', e.message); process.exit(1); });
