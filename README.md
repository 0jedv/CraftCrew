# CraftCrew

Landing y panel para gestionar servidores de Minecraft con amigos. La idea completa está en [`IDEA.md`](./IDEA.md).

## Estructura

- `frontend/` — React + Vite (landing, login/registro, panel por servidor).
- `backend/` — API REST en PHP puro, sin frameworks ni Composer.
- `database/schema.sql` — esquema MySQL.

## Puesta en marcha en local

### 1. Base de datos

Crea la base de datos `craftcrew` e importa el esquema:

```sql
SOURCE database/schema.sql;
```

Por defecto la API se conecta a `127.0.0.1` como `root` sin contraseña. Puedes cambiarlo con las variables de entorno `DB_HOST`, `DB_NAME`, `DB_USER` y `DB_PASS`.

### 2. Backend

Desde `backend/`:

```powershell
php -d upload_max_filesize=210M -d post_max_size=220M -S 127.0.0.1:8000 -t public
```

Los límites de tamaño y extensiones permitidas se ajustan en `backend/config.php`. Los archivos subidos se guardan en `backend/storage/` (fuera de Git).

### 3. Frontend

Desde `frontend/`:

```powershell
npm install
npm run dev
```

Abre `http://localhost:5173`. Vite reenvía `/api` al backend en el puerto 8000.

## Qué incluye esta primera versión

- Landing con botón **Crear servidor**.
- Registro, login y sesión.
- Panel de servidor con pestañas:
  - **Mods:** explorador de carpetas con fecha y nota (editable por el admin), subida de mods y packs (`.jar`, `.zip`, `.mcpack`, `.mcaddon`, `.mrpack`…) y descarga para miembros. El admin puede borrar archivos y carpetas (con todo su contenido). Detecta duplicados por SHA-256.
- Perfil de usuario: cambiar usuario, email y contraseña.
  - **Media:** los miembros suben clips o imágenes y se reproducen en la web, o el admin enlaza una carpeta externa (Google Drive) que se incrusta y se abre desde la pestaña sin guardar nada en el servidor.
  - **Chat:** mensajes del servidor, con miembros activos en los últimos 5 minutos.
  - **Eventos:** calendario semanal de quedadas creadas por el admin, con hora opcional y votación "Asisto / No asisto" de cada miembro.
  - **Misiones:** el admin crea retos; cada jugador marca los suyos como completados.
  - **Normas:** texto editable solo por el admin.
  - **Actividad:** registro de quién subió, borró o cambió archivos, carpetas, normas, misiones, eventos y enlaces.
- Página pública **Cómo funciona** (`/como-funciona`) con guía de uso.
- Selector de idioma **ESP / EN** en toda la interfaz (se guarda en el navegador).
- Invitación mediante código por servidor.

## Pendiente para siguientes versiones

- Integración con Discord (actividad, canal de voz, OAuth).
- Validación automática de logros de Minecraft mediante plugin/mod.
- Subida por fragmentos y almacenamiento S3/R2 para archivos grandes.
- Reproducción de vídeo con saltos (Range) en el servidor PHP.
