# Proyecto Brigadas — SIGO (`CVMSGI`)

Sistema de Gestión Operativa (SIGO) para el control de operaciones de pequeña minería, recepción de oro en plantas, inventario de insumos, despacho de combustible, inspecciones de seguridad, fichas de caracterización, administración de catálogos y auditoría.

## Stack Tecnológico

- **Frontend:** React 19, Vite, TailwindCSS v4, Lucide React, Recharts, Tesseract.js (OCR dinámico)
- **Backend:** Node.js, Express 5 (CommonJS), `mysql2/promise`, `cors`, `dotenv`
- **Base de datos:** MySQL (InnoDB)

## Estructura del Proyecto

```text
Proyecto Brigadas/
├── index.html
├── iniciar_sistema.bat
├── eslint.config.js
├── vite.config.js
├── package.json
├── GUIA_MIGRACION.txt
├── scripts/
│   └── generar_formatos_excel.js
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── database.sql
│   ├── db.js
│   ├── server.js
│   ├── services/
│   │   ├── auditService.js
│   │   └── historicoService.js
│   ├── routes/
│   │   ├── dashboard.routes.js
│   │   ├── catalogos.routes.js
│   │   ├── oro.routes.js
│   │   ├── plantas.routes.js
│   │   ├── operaciones.routes.js
│   │   └── fichas.routes.js
│   ├── migrations/
│   │   ├── migrate_fichas.sql
│   │   └── migrate_plantas.sql
│   └── scripts/
│       ├── alter_codigos.js
│       ├── check_db.js
│       ├── migrate_oro_detalles.js
│       ├── restore_db.js
│       ├── run_migration_plantas.js
│       ├── seed_controladores.js
│       ├── seed_empresas.js
│       └── seed_sectores.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── services/
    │   └── api.js
    ├── hooks/
    │   └── useSigoData.js
    ├── utils/
    │   ├── formatters.js
    │   └── ocr.js
    ├── components/
    │   ├── layout/Sidebar.jsx
    │   ├── common/
    │   │   ├── CardData.jsx
    │   │   ├── ImageUploadBox.jsx
    │   │   └── Toast.jsx
    │   └── recepcion/MaterialDetailsTable.jsx
    └── features/
        ├── dashboard/DashboardView.jsx
        ├── oro/
        │   ├── RecepcionOroView.jsx
        │   └── ActaOroPrintModal.jsx
        ├── plantas/
        │   ├── RecepcionPlantaView.jsx
        │   └── ActaPlantaPrintModal.jsx
        ├── inventario/InventarioView.jsx
        ├── combustible/CombustibleView.jsx
        ├── inspecciones/InspeccionesView.jsx
        ├── fichas/
        │   ├── FichasCaracterizacionView.jsx
        │   ├── FichaPrintModal.jsx
        │   └── SectionCard.jsx
        ├── admin/
        │   ├── AdministracionView.jsx
        │   ├── AdminModal.jsx
        │   └── CrudTable.jsx
        └── auditoria/AuditoriaView.jsx
```

## Módulos Principales

- **Dashboard General:** acumulado histórico de gramos y deudas activas, más comparativa mensual Minería vs Plantas.
- **Pequeña Minería:** recepción de oro con correlativo automático, escaneo OCR de actas, detalle granular, impresión de acta y soft delete auditado; fichas de caracterización con molinos, combustible, coordenadas, deudas e imágenes; inspecciones SSST; control de combustible.
- **Plantas:** recepción de oro en planta con correlativo automático, detalle granular e impresión; inventario de insumos y registro de entradas/salidas.
- **Administración y Auditoría:** CRUD de áreas, sectores, controladores de campo y plantas con vista de organigrama, y registro histórico de auditoría (`log_auditoria`).

## Instalación y Arranque Local

1. **Base de datos:** crea una base de datos MySQL llamada `proyecto` e importa `server/database.sql` (esquema limpio sin datos personales).
2. **Variables de entorno:** copia `server/.env.example` como `server/.env` y ajusta las credenciales de tu MySQL local (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`).
3. **Dependencias:**
   ```bash
   npm install
   cd server && npm install
   ```
4. **Datos ficticios de demostración (opcional):**
   - **En MySQL:** desde `server/`, ejecuta:
     ```bash
     npm run seed:demo
     ```
     *(o importa `server/seed_demo.sql` directamente en phpMyAdmin después de `server/database.sql`).*
   - **Sin MySQL (Modo Demo automático):** si ejecutas solo `npm run dev` sin MySQL encendido, la aplicación activa automáticamente el **Modo Demo (Datos Ficticios)** en memoria para explorar y probar todas las vistas y formularios.
5. **Ejecutar el sistema:** abre `iniciar_sistema.bat`, o inicia ambos procesos por separado:
   ```bash
   node server/server.js
   npm run dev
   ```

## Scripts Disponibles (Frontend)

- `npm run dev` — servidor de desarrollo Vite
- `npm run build` — compilación de producción en `dist/`
- `npm run lint` — verificación con ESLint (`src/`, `server/`, `scripts/`)
- `npm run preview` — vista previa local de la build de producción

> Consulta [GUIA_MIGRACION.txt](./GUIA_MIGRACION.txt) para los pasos detallados de despliegue en otro equipo.
