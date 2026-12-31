# Changelog

Todos los cambios notables de **Proyecto Brigadas (SIGO / CVMSGI)** se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-30

### Agregado
- Arquitectura modular en Frontend (`src/features/`, `src/components/`, `src/services/`, `src/hooks/`, `src/utils/`) y Backend (`server/routes/`, `server/services/`).
- **Modo Demo automático** (`src/data/demoData.js` y `src/services/demoFallback.js`) con datos 100 % ficticios cuando MySQL no está disponible.
- Script y volcado SQL de datos ficticios para MySQL (`server/seed_demo.sql` y `npm run seed:demo`).
- Smoke test multiplataforma del backend (`server/scripts/smoke_check.js`).
- Integración continua con GitHub Actions (`.github/workflows/ci.yml`), plantillas de PR/Issues, licencia MIT, `CONTRIBUTING.md`, `SECURITY.md`, `.editorconfig` y `.gitattributes`.
- Identidad visual propia (`public/favicon.svg` y `docs/banner.svg`) y documentación migrada a `docs/MIGRATION_GUIDE.md`.

### Corregido
- Mismatches de campos y contratos entre Frontend y API en Inventario, Combustible e Inspecciones.
- Regla de Hooks en `DashboardView`, renderizado en cascada en `FichasCaracterizacionView` y parseo seguro de JSON en `AuditoriaView`.
- Validaciones de existencia (`404`), `cantidad_gramos > 0` y protección contra doble anulación en rutas de Oro y Plantas.
- Importación dinámica de `tesseract.js` para reducir el bundle principal de Vite.

### Eliminado
- Archivos temporales, copias de respaldo con datos personales y carpeta anidada heredada.
