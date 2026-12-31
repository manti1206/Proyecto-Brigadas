-- ==============================================================================
-- MÓDULO DE PLANTAS (EXTENSIÓN)
-- ==============================================================================

-- 1. Tabla de Plantas
CREATE TABLE IF NOT EXISTS plantas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    rif VARCHAR(20) UNIQUE NOT NULL,
    responsable_nombre VARCHAR(150) NOT NULL,
    responsable_cedula VARCHAR(20) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabla de Recepción de Oro en Plantas
CREATE TABLE IF NOT EXISTS recepcion_planta (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_acta VARCHAR(100) UNIQUE NOT NULL, 
    planta_id INT NOT NULL,                  
    controlador_id INT,
    usuario_receptor_id INT NOT NULL, 
    
    -- Datos de la medición
    cantidad_gramos DECIMAL(10,2) NOT NULL, 
    peso_fino DECIMAL(10,2),
    
    -- EVIDENCIAS Y DOCUMENTOS
    url_foto_balanza LONGTEXT NOT NULL, -- Foto en Base64
    url_pdf_reporte VARCHAR(255),           
    
    -- CONTROL DE TIEMPOS
    fecha_operacion_real DATETIME NOT NULL, 
    fecha_registro_sistema TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 
    
    observaciones TEXT,                      
    observaciones_acta TEXT,
    observaciones_concepto VARCHAR(500),
    
    -- ELIMINACIÓN SEGURA (Soft-Delete)
    eliminado BOOLEAN DEFAULT FALSE,         
    motivo_eliminacion VARCHAR(255),        
    
    CONSTRAINT chk_planta_oro_cantidad CHECK (cantidad_gramos > 0),
    FOREIGN KEY (planta_id) REFERENCES plantas(id) ON DELETE RESTRICT,
    FOREIGN KEY (controlador_id) REFERENCES controladores_campo(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_receptor_id) REFERENCES usuarios(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Detalles de Recepción en Plantas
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
