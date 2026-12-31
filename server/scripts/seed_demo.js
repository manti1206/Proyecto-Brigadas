const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function seedDemo() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'proyecto',
    multipleStatements: true,
  });

  try {
    const sqlPath = path.join(__dirname, '../seed_demo.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await connection.query(sql);
    console.log('✅ Datos ficticios de demostración cargados correctamente en MySQL.');
  } finally {
    await connection.end();
  }
}

seedDemo().catch(err => {
  console.error('❌ Error cargando datos demo:', err.message);
  process.exit(1);
});
