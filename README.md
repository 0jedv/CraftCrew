# CraftCrew

Web para gestionar servidores de Minecraft con amigos: mods, clips, chat, eventos, misiones, normas y registro de actividad en un solo sitio. La idea original está en [`IDEA.md`](./IDEA.md).

## Funcionalidades

### Zona pública

- **Landing** con presentación del proyecto, lista de características y acceso a crear cuenta o iniciar sesión. Si ya tienes sesión, muestra accesos directos a **Perfil** y **Tus servidores**.
- **Cómo funciona** (`/como-funciona`): guía paso a paso desde crear la cuenta hasta invitar amigos, enlazar la carpeta de Media, organizar eventos o usar misiones y normas. Enlazada desde la landing y desde el pie de todas las páginas.
- **Idioma ESP / EN**: selector con banderitas en la barra superior de todas las vistas. Traduce la interfaz completa y guarda la preferencia en el navegador. Los mensajes de error de la API están en español.
- **Registro, login y sesión** con cookies `HttpOnly` y `SameSite=Lax`.
- **Perfil** (`/perfil`): cambiar nombre de usuario, email y contraseña.

### Panel de servidor

Al crear un servidor se muestra su nombre, descripción y código de invitación, y estas pestañas:

- **Mods:** explorador de carpetas y archivos por servidor. El admin crea carpetas con fecha y nota editable, sube mods y packs (`.jar`, `.zip`, `.mcpack`, `.mcaddon`, `.mrpack`, `.json`, `.toml`, `.cfg`, `.txt`, `.md`) y borra archivos o carpetas con todo su contenido. Todos los miembros descargan archivos y leen la nota de instalación. Se detectan duplicados por SHA-256.
- **Media:** galería de clips e imágenes con vista previa y reproducción en la web. Si el admin enlaza una carpeta externa de Google Drive, la carpeta se incrusta y se abre desde la pestaña sin ocupar espacio en el servidor; si no hay enlace, los miembros pueden subir clips.
- **Chat:** mensajes del servidor con actualización automática y lista de miembros activos en los últimos 5 minutos.
- **Eventos:** calendario semanal (lunes a domingo) con navegación entre semanas. El admin crea eventos con título, descripción, fecha y hora opcional, y puede borrarlos. Cada miembro vota **Asisto** o **No asisto**, cambia su voto o lo retira, y se ven los nombres de quién va y quién no.
- **Misiones:** el admin crea retos (con logro de Minecraft opcional) y cada jugador marca o desmarca los suyos como completados.
- **Normas:** texto editable solo por el admin y visible para todos los miembros.
- **Actividad:** registro de las últimas 100 acciones del servidor (crear servidor, unirse, subir o borrar archivos, carpetas, normas, enlace de Media, misiones y eventos) con usuario, detalle y fecha.

### Roles

- **Admin:** creador del servidor. Gestiona mods, Media, eventos, misiones y normas.
- **Miembro:** accede al servidor, descarga mods, vota eventos, marca misiones, usa el chat y sube clips si no hay carpeta externa.

### Invitaciones

Cada servidor tiene un código de invitación. Cualquier usuario registrado puede unirse escribiéndolo en **Unirse con código** desde el panel de servidores.

## Stack

- **Frontend:** React 18 + Vite + React Router. CSS propio con sistema de diseño Hallmark (tema Vantage), sin librerías de componentes.
- **Backend:** PHP puro (API REST), sin frameworks ni Composer.
- **Base de datos:** MySQL / MariaDB.

## Estructura

```text
CraftCrew/
├─ backend/
│  ├─ config.php              Límites de subida, extensiones permitidas y conexión a BD
│  ├─ public/index.php        Punto de entrada y tabla de rutas de la API
│  └─ src/
│     ├─ helpers.php          Utilidades: BD, sesión, permisos, respuestas, log de actividad
│     ├─ Storage.php          Almacenamiento en disco (backend/storage)
│     └─ Controllers/         Auth, Server, File, Media, Chat, Mission, Events, Activity
├─ database/schema.sql        Esquema completo de la base de datos
├─ frontend/
│  ├─ index.html
│  └─ src/
│     ├─ i18n.jsx             Diccionarios español / inglés y context de idioma
│     ├─ App.jsx              Rutas
│     ├─ api.js / auth.jsx    Cliente HTTP y sesión
│     ├─ styles/app.css       Estilos y tokens del tema
│     ├─ components/          Shell, LangSwitch, PointCloud
│     └─ pages/               Landing, HowItWorks, AuthPage, Dashboard, Profile, ServerPage
│        └─ tabs/             Mods, Media, Chat, Events, Missions, Rules, Activity
├─ IDEA.md                    Idea original del proyecto
└─ README.md
```

## Puesta en marcha en local

### Requisitos

- PHP 8.1 o superior con `pdo_mysql`, `mbstring` y `fileinfo`.
- MySQL o MariaDB.
- Node.js 18 o superior.

### 1. Base de datos

Crea la base de datos `craftcrew` (UTF-8) e importa el esquema:

```sql
CREATE DATABASE craftcrew CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE craftcrew;
SOURCE database/schema.sql;
```

Por defecto la API se conecta a `127.0.0.1` como `root` sin contraseña. Puedes cambiarlo con las variables de entorno `DB_HOST`, `DB_NAME`, `DB_USER` y `DB_PASS`.

### 2. Backend

Desde `backend/`:

```powershell
php -d upload_max_filesize=210M -d post_max_size=220M -S 127.0.0.1:8000 -t public
```

### 3. Frontend

Desde `frontend/`:

```powershell
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite reenvía `/api` al backend en el puerto 8000.

## Configuración y límites

Ajustes en `backend/config.php`:

- Tamaño máximo de mods: 200 MB.
- Tamaño máximo de clips: 500 MB.
- Extensiones de mods: `jar`, `zip`, `mcpack`, `mcaddon`, `mrpack`, `json`, `toml`, `cfg`, `txt`, `md`.
- Extensiones de media: `mp4`, `webm`, `mov`, `png`, `jpg`, `jpeg`, `gif`.
- Minutos para considerar a un miembro activo en el chat: 5.

Los archivos subidos se guardan en `backend/storage/` (ignorado por Git).

## Base de datos

| Tabla | Contenido |
| --- | --- |
| `users` | Cuentas de usuario. |
| `servers` | Servidores con código de invitación, descripción y enlace externo de Media. |
| `server_members` | Relación usuario-servidor con rol `admin` o `member`. |
| `rules` | Normas por servidor. |
| `folders` | Carpetas de Mods con nota y fecha de creación. |
| `files` | Archivos de Mods con tamaño, MIME, SHA-256 y nota. |
| `media` | Clips subidos al servidor. |
| `messages` | Mensajes del chat. |
| `missions` | Misiones por servidor. |
| `mission_completions` | Misiones completadas por cada usuario. |
| `events` | Eventos por servidor con fecha y hora opcional. |
| `event_votes` | Votos de asistencia a eventos (`going` 1 o 0). |
| `activity_log` | Registro de actividad del servidor. |

## API REST

Todas las rutas devuelven JSON y usan la sesión PHP (cookie). Las rutas de servidor comprueban que el usuario sea miembro; las de administración requieren rol `admin`.

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/profile`, `PUT /api/auth/password`.
- **Servidores:** `GET /api/servers`, `POST /api/servers`, `POST /api/servers/join`, `GET /api/servers/:id`, `GET|PUT /api/servers/:id/rules`, `PUT /api/servers/:id/media-link`.
- **Mods:** `GET /api/servers/:id/files`, `POST /api/servers/:id/folders`, `PUT|DELETE /api/folders/:id`, `POST /api/servers/:id/files`, `GET /api/files/:id/download`, `DELETE /api/files/:id`.
- **Media:** `GET|POST /api/servers/:id/media`, `GET /api/media/:id/file`, `DELETE /api/media/:id`.
- **Chat:** `GET|POST /api/servers/:id/messages`.
- **Eventos:** `GET|POST /api/servers/:id/events`, `DELETE /api/events/:id`, `POST /api/events/:id/vote`.
- **Misiones:** `GET|POST /api/servers/:id/missions`, `POST /api/missions/:id/toggle`.
- **Actividad:** `GET /api/servers/:id/activity`.

## Pendiente para siguientes versiones

- Integración con Discord (actividad, canal de voz, OAuth).
- Validación automática de logros de Minecraft mediante plugin/mod.
- Subida por fragmentos y almacenamiento S3/R2 para archivos grandes.
- Reproducción de vídeo con saltos (Range) en el servidor PHP.
- Traducir al inglés los mensajes de error de la API.
