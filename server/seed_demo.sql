-- ==============================================================================
-- DATOS FICTICIOS DE DEMOSTRACIÓN - SISTEMA SIGO (100% FICTICIO, SIN PII)
-- Importar después de server/database.sql
-- ==============================================================================

INSERT IGNORE INTO roles (id, nombre, activo) VALUES
  (1, 'Administrador', 1),
  (2, 'Supervisor', 1),
  (3, 'Operador', 1);

INSERT IGNORE INTO usuarios (id, rol_id, username, password_hash, activo) VALUES
  (1, 1, 'admin', 'CHANGE_ME_HASH', 1);

INSERT IGNORE INTO areas (id, nombre, activo) VALUES
  (1, 'ZONA NORTE', 1),
  (2, 'ZONA SUR', 1),
  (3, 'ZONA ESTE', 1),
  (4, 'ZONA OESTE', 1);

INSERT IGNORE INTO sectores (id, area_id, codigo, nombre, activo) VALUES
  (1, 1, 'SEC-001', 'PUNTO NORTE A', 1),
  (2, 1, 'SEC-002', 'PUNTO NORTE B', 1),
  (3, 2, 'SEC-003', 'PUNTO SUR A', 1),
  (4, 2, 'SEC-004', 'PUNTO SUR B', 1),
  (5, 3, 'SEC-005', 'PUNTO ESTE A', 1),
  (6, 3, 'SEC-006', 'PUNTO ESTE B', 1),
  (7, 4, 'SEC-007', 'PUNTO OESTE A', 1);

INSERT IGNORE INTO empresas (id, nombre, rif, responsable_nombre, responsable_cedula, sector_id, activo) VALUES
  (1, 'Alianza Minera Demo 1 C.A.', 'J-00000001-0', 'Responsable Demo 1', 'V-00000001', 1, 1),
  (2, 'Alianza Minera Demo 2 C.A.', 'J-00000002-0', 'Responsable Demo 2', 'V-00000002', 1, 1),
  (3, 'Alianza Minera Demo 3 C.A.', 'J-00000003-0', 'Responsable Demo 3', 'V-00000003', 2, 1),
  (4, 'Alianza Minera Demo 4 C.A.', 'J-00000004-0', 'Responsable Demo 4', 'V-00000004', 3, 1),
  (5, 'Alianza Minera Demo 5 C.A.', 'J-00000005-0', 'Responsable Demo 5', 'V-00000005', 4, 1),
  (6, 'Alianza Minera Demo 6 C.A.', 'J-00000006-0', 'Responsable Demo 6', 'V-00000006', 5, 1),
  (7, 'Alianza Minera Demo 7 C.A.', 'J-00000007-0', 'Responsable Demo 7', 'V-00000007', 6, 1),
  (8, 'Alianza Minera Demo 8 C.A.', 'J-00000008-0', 'Responsable Demo 8', 'V-00000008', 7, 1);

INSERT IGNORE INTO unidades_produccion (id, sector_id, tipo_unidad, identificacion, nombre, representante_nombre, activo) VALUES
  (1, 1, 'ALIANZA', 'J-00000001-0', 'Unidad Demo Norte', 'Responsable Demo 1', 1),
  (2, 3, 'MOLINO', 'J-00000004-0', 'Molino Demo Sur', 'Responsable Demo 4', 1),
  (3, 5, 'PERSONA_NATURAL', 'V-00000006', 'Productor Demo Este', 'Responsable Demo 6', 1);

INSERT IGNORE INTO controladores_campo (id, nombre, cedula, area_id, activo) VALUES
  (1, 'CONTROLADOR DEMO 1', 'V-00000101', 1, 1),
  (2, 'CONTROLADOR DEMO 2', 'V-00000102', 1, 1),
  (3, 'CONTROLADOR DEMO 3', 'V-00000103', 2, 1),
  (4, 'CONTROLADOR DEMO 4', 'V-00000104', 3, 1),
  (5, 'CONTROLADOR DEMO 5', 'V-00000105', 3, 1),
  (6, 'CONTROLADOR DEMO 6', 'V-00000106', 4, 1);

INSERT IGNORE INTO plantas (id, nombre, rif, responsable_nombre, responsable_cedula, activo) VALUES
  (1, 'PLANTA PROCESADORA DEMO 1', 'J-00000101-0', 'RESPONSABLE PLANTA 1', 'V-00000201', 1),
  (2, 'PLANTA PROCESADORA DEMO 2', 'J-00000102-0', 'RESPONSABLE PLANTA 2', 'V-00000202', 1),
  (3, 'PLANTA PROCESADORA DEMO 3', 'J-00000103-0', 'RESPONSABLE PLANTA 3', 'V-00000203', 1);

INSERT IGNORE INTO catalogo_insumos (id, codigo, descripcion, unidad_medida) VALUES
  (1, 'INS-001', 'Cianuro de Sodio', 'Kg'),
  (2, 'INS-002', 'Carbón Activado', 'Kg'),
  (3, 'INS-003', 'Bolas de Molino 2"', 'Unidades'),
  (4, 'INS-004', 'Cal Hidratada', 'Kg'),
  (5, 'INS-005', 'Aceite Hidráulico', 'Litros');

INSERT IGNORE INTO movimientos_insumos (id, insumo_id, sector_destino_id, tipo_movimiento, cantidad, fecha_operacion_real, usuario_registro_id, eliminado) VALUES
  (1, 1, 1, 'ENTRADA', 500.00, '2026-05-02 09:15:00', 1, 0),
  (2, 1, 3, 'SALIDA', 120.00, '2026-05-06 14:30:00', 1, 0),
  (3, 2, 1, 'ENTRADA', 300.00, '2026-05-10 10:00:00', 1, 0),
  (4, 2, 5, 'SALIDA', 85.00, '2026-05-14 16:10:00', 1, 0),
  (5, 3, 2, 'ENTRADA', 250.00, '2026-05-18 08:45:00', 1, 0),
  (6, 3, 4, 'SALIDA', 60.00, '2026-05-22 11:20:00', 1, 0),
  (7, 4, 6, 'ENTRADA', 400.00, '2026-06-01 09:30:00', 1, 0),
  (8, 5, 7, 'ENTRADA', 180.00, '2026-06-04 15:00:00', 1, 0);

INSERT IGNORE INTO recepcion_oro (id, numero_acta, unidad_produccion_id, sector_id, empresa_id, controlador_id, usuario_receptor_id, cantidad_gramos, peso_fino, url_foto_balanza, fecha_operacion_real, observaciones_acta, observaciones_concepto, eliminado) VALUES
  (1, 'CVM-GGP-GPM-ZONA NORTE-AE-0001-01/2026', 1, 1, 1, 1, 1, 245.50, 215.20, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%201%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-01-15 10:20:00', 'Recepción verificada en balanza digital calibrada (demo).', 'ARRIME PEQUEÑA MINERÍA', 0),
  (2, 'CVM-GGP-GPM-ZONA SUR-AE-0001-02/2026', 2, 3, 4, 3, 1, 318.40, 280.10, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%202%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-02-18 11:45:00', 'Material sellado y registrado sin novedades (demo).', 'PRODUCCIÓN MOLINO', 0),
  (3, 'CVM-GGP-GPM-ZONA ESTE-AE-0001-03/2026', 3, 5, 6, 4, 1, 192.75, 168.90, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%203%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-03-11 09:10:00', 'Entrega programada mensual (demo).', 'ARRIME MENSUAL', 0),
  (4, 'CVM-GGP-GPM-ZONA NORTE-AE-0002-04/2026', 1, 2, 3, 2, 1, 410.00, 365.00, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%204%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-04-20 14:05:00', 'Verificado con testigo de campo (demo).', 'ARRIME TRIMESTRAL', 0),
  (5, 'CVM-GGP-GPM-ZONA OESTE-AE-0001-05/2026', NULL, 7, 8, 6, 1, 158.20, 138.40, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%205%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-05-15 16:30:00', 'Recepción regular zona oeste (demo).', 'ARRIME PEQUEÑA MINERÍA', 0),
  (6, 'CVM-GGP-GPM-ZONA SUR-AE-0002-06/2026', 2, 4, 5, 3, 1, 289.60, 254.00, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%230f172a%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23f59e0b%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EEVIDENCIA%20DEMO%206%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-06-03 12:00:00', 'Pesaje realizado en jornada matutina (demo).', 'PRODUCCIÓN MOLINO', 0);

INSERT IGNORE INTO recepcion_oro_detalles (id, recepcion_id, item_numero, cantidad_piezas, peso_bruto, tipo_ley, peso_fino, observaciones_concepto) VALUES
  (1, 1, 1, '2 PIEZAS', 145.50, '22k', 130.00, 'ORO EN BARRA'),
  (2, 1, 2, '1 LOTE', 100.00, '21k', 85.20, 'GRAMEADO'),
  (3, 2, 1, '3 PIEZAS', 318.40, '22k', 280.10, 'ORO NATIVO'),
  (4, 3, 1, '1 PIEZA', 120.75, '22k', 106.40, 'FUNDIDO'),
  (5, 3, 2, '1 LOTE', 72.00, '20k', 62.50, 'FINO'),
  (6, 4, 1, '4 PIEZAS', 410.00, '22k', 365.00, 'BARRAS'),
  (7, 5, 1, '2 PIEZAS', 158.20, '21k', 138.40, 'PEPAS'),
  (8, 6, 1, '2 PIEZAS', 189.60, '22k', 168.00, 'ORO FUNDIDO'),
  (9, 6, 2, '1 LOTE', 100.00, '21k', 86.00, 'GRAMEADO');

INSERT IGNORE INTO recepcion_planta (id, numero_acta, planta_id, controlador_id, usuario_receptor_id, cantidad_gramos, peso_fino, url_foto_balanza, fecha_operacion_real, observaciones_acta, observaciones_concepto, eliminado) VALUES
  (1, 'CVM-GGP-GPM-PLANTA-PLANTA-PROCESADORA-DEMO-1-AE-0001-01/2026', 1, 1, 1, 620.00, 558.00, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%23064e3b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%2334d399%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EPLANTA%20DEMO%201%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-01-25 13:15:00', 'Lote procesado en planta demo 1.', 'CIANURACIÓN', 0),
  (2, 'CVM-GGP-GPM-PLANTA-PLANTA-PROCESADORA-DEMO-2-AE-0001-03/2026', 2, 3, 1, 485.30, 430.50, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%23064e3b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%2334d399%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EPLANTA%20DEMO%202%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-03-19 10:40:00', 'Lote entregado con acta conforme (demo).', 'CARBÓN ACTIVADO', 0),
  (3, 'CVM-GGP-GPM-PLANTA-PLANTA-PROCESADORA-DEMO-3-AE-0001-05/2026', 3, 4, 1, 540.80, 486.70, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%23064e3b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%2334d399%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EPLANTA%20DEMO%203%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-05-09 15:25:00', 'Recepción regular de planta demo 3.', 'DESORCIÓN', 0),
  (4, 'CVM-GGP-GPM-PLANTA-PLANTA-PROCESADORA-DEMO-1-AE-0002-06/2026', 1, 2, 1, 392.40, 350.00, 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%23064e3b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%2334d399%22%20font-family%3D%22Arial%22%20font-size%3D%2218%22%3EPLANTA%20DEMO%204%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-06-05 11:00:00', 'Cierre de quincena (demo).', 'PROCESAMIENTO', 0);

INSERT IGNORE INTO recepcion_planta_detalles (id, recepcion_id, item_numero, cantidad_piezas, peso_bruto, tipo_ley, peso_fino, observaciones_concepto) VALUES
  (1, 1, 1, '2 BARRAS', 620.00, '22k', 558.00, 'CIANURACIÓN'),
  (2, 2, 1, '1 BARRA', 285.30, '22k', 254.00, 'FUNDICIÓN'),
  (3, 2, 2, '1 BARRA', 200.00, '21k', 176.50, 'FUNDICIÓN'),
  (4, 3, 1, '3 BARRAS', 540.80, '22k', 486.70, 'DESORCIÓN'),
  (5, 4, 1, '2 BARRAS', 392.40, '22k', 350.00, 'PROCESAMIENTO');

INSERT INTO recaudacion_historico (mes_hist, tipo_up, grs_recaudados) VALUES
  ('Enero', 1, 1245.500),
  ('Enero', 2, 980.000),
  ('Febrero', 1, 1580.400),
  ('Febrero', 2, 1120.600),
  ('Marzo', 1, 1320.750),
  ('Marzo', 2, 1485.300),
  ('Abril', 1, 1710.000),
  ('Abril', 2, 1295.800),
  ('Mayo', 1, 1490.200),
  ('Mayo', 2, 1640.800),
  ('Junio', 1, 985.600),
  ('Junio', 2, 1092.400)
ON DUPLICATE KEY UPDATE grs_recaudados = VALUES(grs_recaudados);

INSERT IGNORE INTO fichas_caracterizacion (id, empresa_id, plan_arrime_monto, plan_arrime_moneda, plan_arrime_descripcion, tiene_deuda, deuda_monto, deuda_descripcion, combustible_gasolina_litros, combustible_diesel_litros, coordenada_este, coordenada_norte, observaciones, activo) VALUES
  (1, 1, 350.00, 'GR', 'Meta mensual operativa zona norte (demo).', 0, 0.00, NULL, 800.00, 2200.00, '745120.4', '961450.2', 'Operación continua y documentación al día.', 1),
  (2, 2, 280.00, 'GR', 'Plan mensual estándar (demo).', 1, 115.50, 'Saldo pendiente de arrime mes anterior (demo).', 600.00, 1800.00, '746280.1', '962110.7', 'Compromiso de pago acordado en inspección.', 1),
  (3, 4, 420.00, 'GR', 'Alianza de mediana capacidad (demo).', 0, 0.00, NULL, 950.00, 3100.00, '752400.0', '954320.9', 'Cuenta con dos líneas de molienda activas.', 1),
  (4, 6, 210.00, 'GR', 'Cuota mensual acordada zona este (demo).', 1, 64.25, 'Diferencia pendiente por cierre de lote (demo).', 450.00, 1500.00, '761890.3', '949870.5', 'Mantenimiento preventivo programado.', 1),
  (5, 8, 190.00, 'GR', 'Plan inicial operativo zona oeste (demo).', 0, 0.00, NULL, 400.00, 1200.00, '738510.6', '958200.4', 'En proceso de ampliación de frente.', 1);

INSERT IGNORE INTO molinos_empresa (id, ficha_id, tipo_molino, cantidad, observaciones) VALUES
  (1, 1, 'Molino de Bola', 2, 'Operativos'),
  (2, 1, 'Molino de Mandíbula', 1, 'Primario'),
  (3, 2, 'Molino de Martillo', 2, 'Mantenimiento menor'),
  (4, 3, 'Molino de Bola', 3, 'Alta capacidad'),
  (5, 4, 'Molino de Rodillo', 1, 'Estándar'),
  (6, 5, 'Molino de Impacto', 1, 'En prueba');

INSERT IGNORE INTO imagenes_inspeccion_empresa (id, empresa_id, ficha_id, titulo, descripcion, imagen_base64, fecha_inspeccion) VALUES
  (1, 1, 1, 'Inspección área de molienda', 'Equipos operativos y señalización conforme (demo).', 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%231e293b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%23a78bfa%22%20font-family%3D%22Arial%22%20font-size%3D%2216%22%3EINSPECCION%20DEMO%201%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-05-12'),
  (2, 1, 1, 'Verificación de frente', 'Coordenadas validadas en campo (demo).', 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22320%22%20height%3D%22180%22%3E%3Crect%20width%3D%22320%22%20height%3D%22180%22%20fill%3D%22%231e293b%22%2F%3E%3Ctext%20x%3D%22160%22%20y%3D%2295%22%20text-anchor%3D%22middle%22%20fill%3D%22%2338bdf8%22%20font-family%3D%22Arial%22%20font-size%3D%2216%22%3EINSPECCION%20DEMO%202%3C%2Ftext%3E%3C%2Fsvg%3E', '2026-06-01');

INSERT IGNORE INTO despacho_combustible (id, numero_guia, sector_id, vehiculo_equipo, cantidad_litros, fecha_operacion_real, usuario_despacho_id, eliminado) VALUES
  (1, 'GUIA-DEMO-001', 1, 'Camión Volteo Demo 01', 320.00, '2026-05-15 08:00:00', 1, 0),
  (2, 'GUIA-DEMO-002', 3, 'Planta Eléctrica Demo 02', 450.50, '2026-05-20 09:30:00', 1, 0),
  (3, 'GUIA-DEMO-003', 5, 'Retroexcavadora Demo 01', 280.00, '2026-05-26 11:15:00', 1, 0),
  (4, 'GUIA-DEMO-004', 2, 'Camioneta Campo Demo 04', 95.00, '2026-06-02 14:20:00', 1, 0),
  (5, 'GUIA-DEMO-005', 7, 'Motobomba Demo 03', 150.00, '2026-06-05 10:45:00', 1, 0);

INSERT IGNORE INTO bitacora_inspecciones (id, sector_id, usuario_inspector_id, fecha_inspeccion, tipo_registro, hallazgos_observaciones, url_documento_adjunto, eliminado) VALUES
  (1, 1, 1, '2026-05-10', 'INSPECCION_SEGURIDAD', 'Se verifica uso adecuado de EPP y demarcación de rutas internas (demo).', 'N/A', 0),
  (2, 3, 1, '2026-05-19', 'FICHA_CARACTERIZACION', 'Actualización de inventario de molinos y coordenadas del frente (demo).', 'N/A', 0),
  (3, 5, 1, '2026-05-28', 'INSPECCION_SEGURIDAD', 'Se recomienda reforzar extintores en el área de almacenamiento de combustible (demo).', 'N/A', 0),
  (4, 7, 1, '2026-06-04', 'INSPECCION_SEGURIDAD', 'Revisión de perímetro y control de accesos sin incidencias (demo).', 'N/A', 0);

INSERT IGNORE INTO log_auditoria (id, nombre_tabla, registro_id, accion, usuario_id, valores_anteriores, valores_nuevos, fecha_accion) VALUES
  (1, 'recepcion_oro', 6, 'INSERT', 1, NULL, '{"numero_acta":"CVM-GGP-GPM-ZONA SUR-AE-0002-06/2026","cantidad_gramos":289.6}', '2026-06-03 12:00:05'),
  (2, 'recepcion_planta', 4, 'INSERT', 1, NULL, '{"planta_id":1,"cantidad_gramos":392.4}', '2026-06-05 11:00:10'),
  (3, 'despacho_combustible', 5, 'INSERT', 1, NULL, '{"num_guia":"GUIA-DEMO-005","cantidad_litros":150}', '2026-06-05 10:45:12'),
  (4, 'movimientos_insumos', 8, 'INSERT', 1, NULL, '{"insumo_id":5,"tipo_movimiento":"ENTRADA","cantidad":180}', '2026-06-04 15:00:08'),
  (5, 'bitacora_inspecciones', 4, 'INSERT', 1, NULL, '{"sector_id":7,"tipo_registro":"INSPECCION_SEGURIDAD"}', '2026-06-04 16:10:02'),
  (6, 'recepcion_oro', 4, 'UPDATE', 1, '{"cantidad_gramos":405.0}', '{"cantidad_gramos":410.0}', '2026-04-21 09:05:00');
