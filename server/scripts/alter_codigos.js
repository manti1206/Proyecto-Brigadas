const db = require('../db');

async function autoIncrementCodigos() {
  try {
    console.log('Aplicando cambios a columnas codigo...');

    // 1. Permitir que codigo sea NULL (o opcional inicialmente)
    await db.query('ALTER TABLE sectores MODIFY COLUMN codigo VARCHAR(20) NULL UNIQUE');
    await db.query('ALTER TABLE catalogo_insumos MODIFY COLUMN codigo VARCHAR(20) NULL UNIQUE');

    // 2. Eliminar triggers anteriores (por si acaso)
    await db.query('DROP TRIGGER IF EXISTS BEFORE_INSERT_SECTORES_CODIGO');
    await db.query('DROP TRIGGER IF EXISTS BEFORE_INSERT_INSUMOS_CODIGO');

    // 3. Crear Trigger para generar código en sectores si viene vacío
    const triggerSectores = `
      CREATE TRIGGER BEFORE_INSERT_SECTORES_CODIGO
      BEFORE INSERT ON sectores
      FOR EACH ROW
      BEGIN
        DECLARE nextId INT;
        IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
          SELECT AUTO_INCREMENT INTO nextId
          FROM information_schema.TABLES
          WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'sectores';
          SET NEW.codigo = CONCAT('SEC-', LPAD(nextId, 3, '0'));
        END IF;
      END;
    `;
    await db.query(triggerSectores);
    console.log('✅ Trigger de codigo de sectores creado exitosamente.');

    // 4. Crear Trigger para generar código en insumos si viene vacío
    const triggerInsumos = `
      CREATE TRIGGER BEFORE_INSERT_INSUMOS_CODIGO
      BEFORE INSERT ON catalogo_insumos
      FOR EACH ROW
      BEGIN
        DECLARE nextId INT;
        IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
          SELECT AUTO_INCREMENT INTO nextId
          FROM information_schema.TABLES
          WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'catalogo_insumos';
          SET NEW.codigo = CONCAT('INS-', LPAD(nextId, 3, '0'));
        END IF;
      END;
    `;
    await db.query(triggerInsumos);
    console.log('✅ Trigger de codigo de insumos creado exitosamente.');

    console.log('🎉 Todo listo.');
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    process.exit();
  }
}

autoIncrementCodigos();
