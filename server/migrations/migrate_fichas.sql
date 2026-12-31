-- ==============================================================================
-- MIGRACIÓN: MÓDULO FICHAS DE CARACTERIZACIÓN
-- Ejecutar en MySQL para agregar las nuevas tablas al sistema existente
-- ==============================================================================

-- Tabla principal de Fichas de Caracterización por empresa/alianza
CREATE TABLE IF NOT EXISTS fichas_caracterizacion (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id      INT NOT NULL,

    -- Plan de Arrime (monto mensual estipulado)
    plan_arrime_monto       DECIMAL(15,2) DEFAULT 0.00,
    plan_arrime_moneda      VARCHAR(10) DEFAULT 'USD',
    plan_arrime_descripcion TEXT,

    -- Deudas
    tiene_deuda         TINYINT(1) DEFAULT 0,
    deuda_monto         DECIMAL(15,2) DEFAULT 0.00,
    deuda_descripcion   TEXT,

    -- Combustible mensual
    combustible_gasolina_litros     DECIMAL(10,2) DEFAULT 0.00,
    combustible_diesel_litros       DECIMAL(10,2) DEFAULT 0.00,

    -- Coordenadas del frente de trabajo
    coordenada_este     VARCHAR(50),
    coordenada_norte    VARCHAR(50),

    -- Observaciones generales
    observaciones       TEXT,

    -- Control
    activo              TINYINT(1) DEFAULT 1,
    creado_en           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de tipos/cantidad de molinos por empresa
CREATE TABLE IF NOT EXISTS molinos_empresa (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    ficha_id        INT NOT NULL,
    tipo_molino     VARCHAR(100) NOT NULL,
    cantidad        INT NOT NULL DEFAULT 1,
    observaciones   VARCHAR(255),
    FOREIGN KEY (ficha_id) REFERENCES fichas_caracterizacion(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de imágenes de inspección vinculadas a la empresa (para la ficha)
CREATE TABLE IF NOT EXISTS imagenes_inspeccion_empresa (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id      INT NOT NULL,
    ficha_id        INT,
    titulo          VARCHAR(150),
    descripcion     TEXT,
    imagen_base64   LONGTEXT NOT NULL,
    fecha_inspeccion DATE NOT NULL,
    creado_en       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
    FOREIGN KEY (ficha_id) REFERENCES fichas_caracterizacion(id) ON DELETE SET NULL
) ENGINE=InnoDB;
