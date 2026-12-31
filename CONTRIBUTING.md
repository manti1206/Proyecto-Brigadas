# Guía de Contribución

¡Gracias por contribuir a **Proyecto Brigadas (SIGO / CVMSGI)**!

## Flujo de Trabajo

1. Crea una rama a partir de `main` usando un prefijo descriptivo:
   - `feat/<nombre>` para nuevas funcionalidades
   - `fix/<nombre>` para corrección de errores
   - `refactor/<nombre>` para refactorización interna
   - `docs/<nombre>` para documentación
2. Realiza cambios pequeños, enfocados y fáciles de revisar.
3. Usa mensajes de commit siguiendo [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat: add fuel report filter by area`
   - `fix: prevent double soft delete on recepcion_oro`
   - `docs: update migration instructions`
4. Antes de abrir un Pull Request, asegúrate de que pasen todas las verificaciones locales.

## Verificaciones Obligatorias

```bash
# Frontend (raíz)
npm run check

# Backend (server/)
cd server
npm test
```

- `npm run lint` debe finalizar con **0 errores y 0 warnings**.
- `npm run build` debe compilar limpiamente.
- `server`: `npm test` debe validar la sintaxis de todos los `.js` y el montaje de rutas Express.

## Privacidad y Datos

- **No subas** archivos `.env`, credenciales reales, volcados SQL con datos personales ni documentos con metadatos sensibles.
- Usa siempre datos 100 % ficticios en `src/data/demoData.js`, `server/seed_demo.sql` y scripts de seed.
