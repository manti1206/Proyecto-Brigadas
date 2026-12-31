const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'proyecto'
  });

  const sql = fs.readFileSync(path.join(__dirname, '../migrations/migrate_plantas.sql'), 'utf8');
  const queries = sql.split(';').filter(q => q.trim() !== '');

  for (let query of queries) {
    console.log('Executing query:', query.substring(0, 100).replace(/\n/g, ' ') + '...');
    await connection.query(query);
  }

  console.log('Migration completed successfully!');
  await connection.destroy();
  process.exit(0);
}

migrate().catch(err => {
  console.error('Migration failed:', err.message || err);
  if (err.sql) console.error('Caused by SQL:', err.sql);
  process.exit(1);
});
