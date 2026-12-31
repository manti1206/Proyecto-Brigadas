const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const db = require('./db');
const dashboardRoutes = require('./routes/dashboard.routes');
const catalogosRoutes = require('./routes/catalogos.routes');
const oroRoutes = require('./routes/oro.routes');
const plantasRoutes = require('./routes/plantas.routes');
const operacionesRoutes = require('./routes/operaciones.routes');
const fichasRoutes = require('./routes/fichas.routes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.use('/api', dashboardRoutes);
  app.use('/api', catalogosRoutes);
  app.use('/api', oroRoutes);
  app.use('/api', plantasRoutes);
  app.use('/api', operacionesRoutes);
  app.use('/api', fichasRoutes);

  return app;
}

const app = createApp();

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Servidor backend corriendo en el puerto ${PORT}`);
    db.query('SELECT 1')
      .then(() => console.log('✅ Conexión a la base de datos establecida.'))
      .catch(err => console.error('❌ Error conectando a la base de datos:', err.message));
  });
}

module.exports = { app, createApp };
