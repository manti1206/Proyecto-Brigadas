-- ==============================================================================
-- SISTEMA DE GESTIÓN OPERATIVA (SIGO) - ESQUEMA LIMPIO (SIN DATOS PERSONALES)
-- MOTOR: MySQL (InnoDB)
-- NOTA: Ejecutar en orden para respetar las llaves foráneas (Foreign Keys)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. MÓDULO CORE: SEGURIDAD Y AUDITORÍA
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL, -- Ej: Administrador, Supervisor, Operador
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rol_id INT NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,

    FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS log_auditoria (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre_tabla VARCHAR(50) NOT NULL,
    registro_id INT NOT NULL,
    accion ENUM('INSERT', 'UPDATE', 'DELETE', 'SOFT_DELETE') NOT NULL,
    usuario_id INT NOT NULL,
    valores_anteriores JSON,
    valores_nuevos JSON,
    ip_origen VARCHAR(45),
    fecha_accion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- 2. CATÁLOGOS MAESTROS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS areas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sectores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    area_id INT NOT NULL,
    codigo VARCHAR(20) NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    responsable_nombre VARCHAR(150),
    responsable_cedula VARCHAR(20),
    empresa_responsable VARCHAR(150),
    activo BOOLEAN DEFAULT TRUE,

    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS unidades_produccion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sector_id INT NOT NULL,
    tipo_unidad ENUM('ALIANZA', 'PERSONA_NATURAL', 'MOLINO') NOT NULL,
    identificacion VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    representante_nombre VARCHAR(150),
    activo BOOLEAN DEFAULT TRUE,

    FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    rif VARCHAR(20) UNIQUE NOT NULL,
    responsable_nombre VARCHAR(150) NOT NULL,
    responsable_cedula VARCHAR(20) NOT NULL,
    sector_id INT NOT NULL,
    activo TINYINT(1) DEFAULT 1,

    FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS controladores_campo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    cedula VARCHAR(20) UNIQUE NOT NULL,
    area_id INT NOT NULL,
    activo BOOLEAN DEFAULT TRUE,

    FOREIGN KEY (area_id) REFERENCES areas(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS catalogo_insumos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NULL UNIQUE,
    descripcion VARCHAR(100) NOT NULL,
    unidad_medida VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS plantas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    rif VARCHAR(20) UNIQUE NOT NULL,
    responsable_nombre VARCHAR(150) NOT NULL,
    responsable_cedula VARCHAR(20) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- TRIGGERS PARA AUTOGENERACIÓN DE CÓDIGOS (SEC-XXX e INS-XXX)
-- ------------------------------------------------------------------------------
DELIMITER //

DROP TRIGGER IF EXISTS BEFORE_INSERT_SECTORES_CODIGO //
CREATE TRIGGER BEFORE_INSERT_SECTORES_CODIGO
BEFORE INSERT ON sectores
FOR EACH ROW
BEGIN
  DECLARE next_id INT;
  IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
    SELECT IFNULL(AUTO_INCREMENT, 1) INTO next_id
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'sectores';
    SET NEW.codigo = CONCAT('SEC-', LPAD(next_id, 3, '0'));
  END IF;
END //

DROP TRIGGER IF EXISTS BEFORE_INSERT_INSUMOS_CODIGO //
CREATE TRIGGER BEFORE_INSERT_INSUMOS_CODIGO
BEFORE INSERT ON catalogo_insumos
FOR EACH ROW
BEGIN
  DECLARE next_id INT;
  IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
    SELECT IFNULL(AUTO_INCREMENT, 1) INTO next_id
    FROM information_schema.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'catalogo_insumos';
    SET NEW.codigo = CONCAT('INS-', LPAD(next_id, 3, '0'));
  END IF;
END //

DELIMITER ;

-- ------------------------------------------------------------------------------
-- 3. MÓDULO TRANSACCIONAL: OPERACIONES DIARIAS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS recepcion_oro (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_acta VARCHAR(100) UNIQUE NOT NULL,
    unidad_produccion_id INT,
    sector_id INT NOT NULL,
    empresa_id INT NULL,
    controlador_id INT,
    usuario_receptor_id INT NOT NULL,

    cantidad_gramos DECIMAL(10,2) NOT NULL,
    peso_fino DECIMAL(10,2),

    url_foto_balanza LONGTEXT NOT NULL,
    url_pdf_reporte VARCHAR(255),

    fecha_operacion_real DATETIME NOT NULL,
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    observaciones TEXT,
    observaciones_acta TEXT,
    observaciones_concepto VARCHAR(500),

    eliminado BOOLEAN DEFAULT FALSE,
    motivo_eliminacion VARCHAR(255),

    CONSTRAINT chk_oro_cantidad CHECK (cantidad_gramos > 0),
    FOREIGN KEY (unidad_produccion_id) REFERENCES unidades_produccion(id) ON DELETE SET NULL,
    FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT,
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE SET NULL,
    FOREIGN KEY (controlador_id) REFERENCES controladores_campo(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_receptor_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recepcion_oro_detalles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recepcion_id BIGINT NOT NULL,
    item_numero INT NOT NULL,
    cantidad_piezas VARCHAR(100) NOT NULL,
    peso_bruto DECIMAL(10,2) NOT NULL,
    tipo_ley VARCHAR(50),
    peso_fino DECIMAL(10,2),
    observaciones_concepto VARCHAR(500),

    FOREIGN KEY (recepcion_id) REFERENCES recepcion_oro(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recepcion_planta (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_acta VARCHAR(100) UNIQUE NOT NULL,
    planta_id INT NOT NULL,
    controlador_id INT,
    usuario_receptor_id INT NOT NULL,

    cantidad_gramos DECIMAL(10,2) NOT NULL,
    peso_fino DECIMAL(10,2),

    url_foto_balanza LONGTEXT NOT NULL,
    url_pdf_reporte VARCHAR(255),

    fecha_operacion_real DATETIME NOT NULL,
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    observaciones TEXT,
    observaciones_acta TEXT,
    observaciones_concepto VARCHAR(500),

    eliminado BOOLEAN DEFAULT FALSE,
    motivo_eliminacion VARCHAR(255),

    CONSTRAINT chk_planta_oro_cantidad CHECK (cantidad_gramos > 0),
    FOREIGN KEY (planta_id) REFERENCES plantas(id) ON DELETE RESTRICT,
    FOREIGN KEY (controlador_id) REFERENCES controladores_campo(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_receptor_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recepcion_planta_detalles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recepcion_id BIGINT NOT NULL,
    item_numero INT NOT NULL,
    cantidad_piezas VARCHAR(100) NOT NULL,
    peso_bruto DECIMAL(10,2) NOT NULL,
    tipo_ley VARCHAR(50),
    peso_fino DECIMAL(10,2),
    observaciones_concepto VARCHAR(500),

    FOREIGN KEY (recepcion_id) REFERENCES recepcion_planta(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS despacho_combustible (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_guia VARCHAR(50) UNIQUE NOT NULL,
    sector_id INT NOT NULL,
    vehiculo_equipo VARCHAR(50),
    cantidad_litros DECIMAL(10,2) NOT NULL,

    fecha_operacion_real DATETIME NOT NULL,
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    usuario_despacho_id INT NOT NULL,

    eliminado BOOLEAN DEFAULT FALSE,
    motivo_eliminacion VARCHAR(255),

    CONSTRAINT chk_combustible_cantidad CHECK (cantidad_litros > 0),
    FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT,
    FOREIGN KEY (usuario_despacho_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimientos_insumos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    insumo_id INT NOT NULL,
    sector_destino_id INT NOT NULL,
    tipo_movimiento ENUM('ENTRADA', 'SALIDA') NOT NULL,
    cantidad DECIMAL(10,2) NOT NULL,

    fecha_operacion_real DATETIME NOT NULL,
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    usuario_registro_id INT NOT NULL,

    eliminado BOOLEAN DEFAULT FALSE,
    motivo_eliminacion VARCHAR(255),

    CONSTRAINT chk_mov_cantidad CHECK (cantidad > 0),
    FOREIGN KEY (insumo_id) REFERENCES catalogo_insumos(id) ON DELETE RESTRICT,
    FOREIGN KEY (sector_destino_id) REFERENCES sectores(id) ON DELETE RESTRICT,
    FOREIGN KEY (usuario_registro_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bitacora_inspecciones (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sector_id INT NOT NULL,
    usuario_inspector_id INT NOT NULL,
    fecha_inspeccion DATE NOT NULL,
    tipo_registro ENUM('INSPECCION_SEGURIDAD', 'FICHA_CARACTERIZACION') NOT NULL,
    hallazgos_observaciones TEXT NOT NULL,

    url_documento_adjunto VARCHAR(255) NOT NULL,
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    eliminado BOOLEAN DEFAULT FALSE,
    motivo_eliminacion VARCHAR(255),

    FOREIGN KEY (sector_id) REFERENCES sectores(id) ON DELETE RESTRICT,
    FOREIGN KEY (usuario_inspector_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- 4. FICHAS DE CARACTERIZACIÓN
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS fichas_caracterizacion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id INT NOT NULL,

    plan_arrime_monto DECIMAL(15,2) DEFAULT 0.00,
    plan_arrime_moneda VARCHAR(10) DEFAULT 'USD',
    plan_arrime_descripcion TEXT,

    tiene_deuda TINYINT(1) DEFAULT 0,
    deuda_monto DECIMAL(15,2) DEFAULT 0.00,
    deuda_descripcion TEXT,

    combustible_gasolina_litros DECIMAL(10,2) DEFAULT 0.00,
    combustible_diesel_litros DECIMAL(10,2) DEFAULT 0.00,

    coordenada_este VARCHAR(50),
    coordenada_norte VARCHAR(50),

    observaciones TEXT,

    activo TINYINT(1) DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS molinos_empresa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ficha_id INT NOT NULL,
    tipo_molino VARCHAR(100) NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    observaciones VARCHAR(255),

    FOREIGN KEY (ficha_id) REFERENCES fichas_caracterizacion(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS imagenes_inspeccion_empresa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa_id INT NOT NULL,
    ficha_id INT,
    titulo VARCHAR(150),
    descripcion TEXT,
    imagen_base64 LONGTEXT NOT NULL,
    fecha_inspeccion DATE NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (empresa_id) REFERENCES empresas(id) ON DELETE CASCADE,
    FOREIGN KEY (ficha_id) REFERENCES fichas_caracterizacion(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- 5. HISTÓRICO DE RECAUDACIÓN (DASHBOARD)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS recaudacion_historico (
    id_hist INT AUTO_INCREMENT PRIMARY KEY,
    mes_hist VARCHAR(20) NOT NULL,
    tipo_up INT NOT NULL, -- 1 = Pequeña Minería, 2 = Plantas
    grs_recaudados DECIMAL(10,3) NOT NULL DEFAULT 0.000,
    UNIQUE KEY uk_mes_tipo (mes_hist, tipo_up)
) ENGINE=InnoDB;

-- ------------------------------------------------------------------------------
-- 6. DATOS INICIALES MÍNIMOS GENÉRICOS (SIN DATOS PERSONALES)
-- ------------------------------------------------------------------------------

INSERT IGNORE INTO roles (id, nombre, activo) VALUES
  (1, 'Administrador', 1),
  (2, 'Supervisor', 1),
  (3, 'Operador', 1);

INSERT IGNORE INTO usuarios (id, rol_id, username, password_hash, activo) VALUES
  (1, 1, 'admin', 'CHANGE_ME_HASH', 1);
