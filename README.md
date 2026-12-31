<p align="center">
  <img src="./docs/banner.svg" alt="Proyecto Brigadas - SIGO CVMSGI" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/manti1206/Proyecto-Brigadas/actions/workflows/ci.yml">
    <img src="https://github.com/manti1206/Proyecto-Brigadas/actions/workflows/ci.yml/badge.svg" alt="CI Status" />
  </a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="TailwindCSS v4" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/MySQL-InnoDB-4479A1?style=flat-square&logo=mysql&logoColor=white" alt="MySQL InnoDB" />
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square" alt="License MIT" />
  </a>
</p>

<p align="center">
  <strong>Sistema de Gestión Operativa (SIGO / CVMSGI)</strong> para el control integral de pequeña minería, recepción de oro en plantas, inventarios, combustible, inspecciones de seguridad, fichas de caracterización y auditoría.
</p>

<p align="center">
  <a href="#-inicio-rápido">Inicio rápido</a> ·
  <a href="#-módulos-principales">Módulos</a> ·
  <a href="#-arquitectura">Arquitectura</a> ·
  <a href="#-api-rest">API REST</a> ·
  <a href="./docs/MIGRATION_GUIDE.md">Guía de migración</a> ·
  <a href="./CONTRIBUTING.md">Contribuir</a>
</p>

---

## Descripción

**Proyecto Brigadas** es una aplicación web full-stack con arquitectura modular cliente-servidor. Incluye:

- **Respaldo automático en Modo Demo:** si MySQL no está encendido, el frontend cambia automáticamente a un dataset 100 % ficticio en memoria (`Modo Demo (Datos Ficticios)`) para explorar todas las vistas, crear registros, imprimir actas y revisar auditoría sin configuración adicional.
- **Integración completa con MySQL:** al iniciar el backend con MySQL disponible, la aplicación trabaja directamente contra la base de datos (`DB Conectada (MySQL)`).
- **Auditoría y borrado lógico (`soft delete`):** las operaciones críticas de recepción, inventario, combustible e inspecciones quedan trazadas en `log_auditoria`.
- **Escaneo OCR bajo demanda:** `tesseract.js` se carga dinámicamente para extraer peso y pistas de sector/controlador desde imágenes de actas sin penalizar el tamaño del bundle inicial.
- **Cero datos personales:** el repositorio solo contiene esquema limpio y datos ficticios de demostración.

---

## Módulos Principales

| Módulo | Funcionalidades |
| :--- | :--- |
| **Dashboard General** | Acumulado histórico de gramos procesados, total de deudas activas y gráfica comparativa mensual (Pequeña Minería vs Plantas). |
| **Recepción de Oro** | Correlativo automático por área/año, selectores en cascada, OCR de actas, tabla granular de piezas/ley/fino, carga de evidencia, edición, impresión de acta y anulación auditada. |
| **Recepción en Plantas** | Flujo dedicado para plantas procesadoras con correlativo propio, detalles múltiples, vista imprimible y actualización automática del histórico. |
| **Fichas de Caracterización** | Gestión por empresa/alianza: plan de arrime (g/mes), deudas, molinos, combustible mensual, coordenadas, galería de inspecciones e impresión formal. |
| **Inventario de Insumos** | Catálogo con cálculo dinámico de stock actual y registro de movimientos `ENTRADA` / `SALIDA` por sector. |
| **Control de Combustible** | Despachos por área/sector con generación automática de guía y registro histórico. |
| **Inspecciones SSST** | Bitácora por área/sector diferenciando `INSPECCION_SEGURIDAD` y `FICHA_CARACTERIZACION`. |
| **Administración** | Organigrama interactivo por áreas y CRUD de áreas, sectores, controladores de campo y plantas. |
| **Auditoría DB** | Trazabilidad cronológica (`INSERT`, `UPDATE`, `SOFT_DELETE`) con visualización segura de valores anteriores y nuevos en JSON. |

---

## Arquitectura

```mermaid
flowchart LR
  UI["Frontend React 19 + Vite 8\n(TailwindCSS v4 · Recharts)"]
  API["src/services/api.js\n+ useSigoData"]
  DEMO["Modo Demo en Memoria\n(src/services/demoFallback.js)"]
  SRV["Backend Express 5\n(server/routes · server/services)"]
  DB[("MySQL InnoDB\n(proyecto)")]

  UI --> API
  API -->|"MySQL disponible"| SRV
  SRV --> DB
  API -.->|"Fallback automático sin MySQL"| DEMO
```

---

## Inicio Rápido

### Opción A — Modo Demo inmediato (sin MySQL)

```bash
git clone https://github.com/manti1206/Proyecto-Brigadas.git
cd Proyecto-Brigadas
npm install
npm run dev
```

Abre la URL que muestra Vite (por defecto `http://localhost:5173`). El encabezado mostrará **Modo Demo (Datos Ficticios)**.

### Opción B — Full-Stack con MySQL y datos ficticios

1. Crea una base de datos MySQL llamada `proyecto` e importa [server/database.sql](./server/database.sql).
2. Copia los archivos de entorno:
   ```bash
   cp .env.example .env
   cp server/.env.example server/.env
   ```
3. Instala dependencias y carga datos ficticios opcionales:
   ```bash
   npm install
   cd server
   npm install
   npm run seed:demo
   ```
4. Inicia backend y frontend (o usa `iniciar_sistema.bat` en Windows):
   ```bash
   # Terminal 1 (Backend)
   cd server && npm start

   # Terminal 2 (Frontend)
   npm run dev
   ```

> Para instrucciones detalladas paso a paso en Windows/XAMPP consulta [docs/MIGRATION_GUIDE.md](./docs/MIGRATION_GUIDE.md).

---

## Variables de Entorno

| Archivo | Variable | Valor por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `.env` | `VITE_API_URL` | `http://localhost:3000/api` | URL base del backend consumido por el frontend |
| `server/.env` | `PORT` | `3000` | Puerto HTTP del servidor Express |
| `server/.env` | `DB_HOST` | `localhost` | Host de MySQL |
| `server/.env` | `DB_USER` | `root` | Usuario de MySQL |
| `server/.env` | `DB_PASSWORD` | *(vacío)* | Contraseña de MySQL |
| `server/.env` | `DB_NAME` | `proyecto` | Nombre de la base de datos |

---

## API REST

| Dominio | Rutas |
| :--- | :--- |
| **Sistema / Dashboard** | `GET /api/health` · `GET /api/dashboard` · `GET /api/recaudacion-historico` · `GET /api/auditoria` |
| **Catálogos** | `GET/POST/PUT/DELETE /api/areas` · `/api/sectores` · `/api/empresas` · `/api/controladores` · `/api/plantas` · `GET /api/unidades` |
| **Recepción de Oro** | `GET /api/oro/next-correlative` · `GET/POST /api/oro` · `PUT/DELETE /api/oro/:id` |
| **Recepción Plantas** | `GET /api/recepcion-planta/next-correlative` · `GET/POST /api/recepcion-planta` · `PUT/DELETE /api/recepcion-planta/:id` |
| **Operaciones** | `GET /api/insumos` · `GET/POST /api/movimientos` · `GET/POST /api/combustible` · `GET/POST /api/inspecciones` |
| **Fichas** | `GET/POST /api/fichas` · `GET /api/fichas-empresas` · `GET /api/fichas/:empresa_id` · `POST /api/fichas/:empresa_id/imagenes` · `GET/DELETE /api/fichas-imagen/:imagen_id` |

---

## Scripts Disponibles

### Frontend (raíz)

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor de desarrollo de Vite |
| `npm run build` | Compila la aplicación para producción en `dist/` |
| `npm run lint` | Ejecuta ESLint sobre `src/`, `server/` y `scripts/` |
| `npm run check` | Ejecuta `lint` + `build` en un solo comando |
| `npm run preview` | Previsualiza localmente el build de producción |

### Backend (`server/`)

| Comando | Descripción |
| :--- | :--- |
| `npm start` | Inicia la API REST en el puerto configurado |
| `npm test` | Verifica sintaxis de `server/**/*.js` y carga de rutas Express |
| `npm run seed:demo` | Inserta datos ficticios de demostración en MySQL |

---

## Estructura del Proyecto

```text
Proyecto-Brigadas/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml
├── docs/
│   ├── banner.svg
│   └── MIGRATION_GUIDE.md
├── public/
│   └── favicon.svg
├── scripts/
│   └── generar_formatos_excel.js
├── server/
│   ├── .env.example
│   ├── database.sql
│   ├── seed_demo.sql
│   ├── db.js
│   ├── server.js
│   ├── services/          # auditService, historicoService
│   ├── routes/            # Routers Express por dominio
│   ├── migrations/        # Migraciones SQL históricas
│   └── scripts/           # Seeds, utilidades y smoke_check.js
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── data/              # Dataset ficticio (Modo Demo)
    ├── services/          # Cliente HTTP + fallback demo
    ├── hooks/             # Estado global y sincronización
    ├── utils/             # Formateadores y OCR dinámico
    ├── components/        # Layout, comunes y tabla de detalles
    └── features/          # Vistas modulares por dominio
```

---

## Documentación y Gobernanza

- [Guía de migración e instalación](./docs/MIGRATION_GUIDE.md)
- [Guía de contribución](./CONTRIBUTING.md)
- [Historial de cambios](./CHANGELOG.md)
- [Política de seguridad](./SECURITY.md)
- [Licencia MIT](./LICENSE)
