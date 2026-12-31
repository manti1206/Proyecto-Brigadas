# Guía de Migración e Instalación Local

Esta guía explica cómo instalar y poner en marcha **Proyecto Brigadas — SIGO (`CVMSGI`)** en un equipo nuevo sin datos personales ni credenciales preconfiguradas.

## Requisitos Previos

- **Node.js** 20 o superior (recomendado LTS 22+)
- **MySQL** 8 / MariaDB (por ejemplo mediante XAMPP)
- **Git**

## 1. Clonar el Repositorio

```bash
git clone https://github.com/manti1206/Proyecto-Brigadas.git
cd Proyecto-Brigadas
```

## 2. Configurar la Base de Datos (Opcional si usarás solo Modo Demo)

1. Inicia el servicio de **MySQL**.
2. Crea una base de datos llamada `proyecto` con cotejamiento `utf8mb4_general_ci`.
3. Importa el esquema limpio:
   - Desde **phpMyAdmin:** selecciona `proyecto` → pestaña **Importar** → elige `server/database.sql`.
   - Desde **CLI:**
     ```bash
     mysql -u root -p proyecto < server/database.sql
     ```

## 3. Configurar Variables de Entorno

### Frontend (raíz del proyecto)

```bash
cp .env.example .env
```

En PowerShell:

```powershell
Copy-Item .env.example .env
```

### Backend (`server/`)

```bash
cp server/.env.example server/.env
```

En PowerShell:

```powershell
Copy-Item server\.env.example server\.env
```

Ajusta `DB_HOST`, `DB_USER`, `DB_PASSWORD` y `DB_NAME` según tu instalación local de MySQL.

## 4. Instalar Dependencias

```bash
npm install
cd server && npm install
```

## 5. Cargar Datos Ficticios de Demostración (Opcional)

Con MySQL encendido y las tablas creadas:

```bash
cd server
npm run seed:demo
```

También puedes importar `server/seed_demo.sql` directamente desde phpMyAdmin.

## 6. Iniciar el Sistema

- **Windows (un solo paso):** ejecuta `iniciar_sistema.bat` desde la raíz.
- **Manual (dos terminales):**
  - Terminal 1 (Backend): `cd server && npm start`
  - Terminal 2 (Frontend): `npm run dev`
- **Solo Modo Demo (sin MySQL):** ejecuta `npm run dev`; la aplicación activará automáticamente los datos ficticios en memoria.

## Verificación Rápida

- Salud de la API: `http://localhost:3000/api/health`
- Aplicación web: URL indicada por Vite (por defecto `http://localhost:5173`)
