# Política de Seguridad

## Manejo de Credenciales y Datos

- Nunca subas archivos `.env` ni `server/.env` al repositorio. Utiliza únicamente las plantillas `.env.example` y `server/.env.example`.
- No incluyas volcados de base de datos reales ni datos personales (nombres reales, cédulas, RIFs, teléfonos o correos) en commits, issues o Pull Requests.
- En despliegues reales, reemplaza el hash placeholder (`CHANGE_ME_HASH`) del usuario inicial en `server/database.sql` por una contraseña segura con hash fuerte (`bcrypt` / `argon2`) y habilita autenticación real (JWT/sesiones).

## Reporte de Vulnerabilidades

Si detectas una vulnerabilidad de seguridad en este repositorio:

1. Evita publicarla en un Issue público con detalles explotables.
2. Reporta el problema mediante un **Security Advisory privado** en la pestaña **Security** del repositorio en GitHub.
3. Incluye pasos mínimos para reproducir el problema y el impacto estimado.
