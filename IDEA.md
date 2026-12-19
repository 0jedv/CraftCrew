# CraftCrew

Plataforma web para crear y gestionar servidores de Minecraft con amigos. Pensada para crecer más adelante a otros juegos, pero la primera versión se centra solo en Minecraft.

## Objetivo

Una landing atractiva desde la que cualquiera puede crear un servidor, invitar a sus amigos y tener en un único sitio los mods, los clips, el chat, las misiones y las normas.

## Stack

- **Frontend:** React
- **Backend:** PHP puro (API REST)
- **Base de datos:** MySQL
- **Extras:** JavaScript

## Funcionalidades

### 1. Landing page
- Presentación atractiva del proyecto.
- Botón principal "Crear servidor" (lleva a login/registro si no hay sesión).

### 2. Autenticación
- Registro y login.
- Sesiones o JWT en PHP.
- Contraseñas cifradas con `password_hash`.

### 3. Panel de servidor
Al crear un servidor se accede a un panel con varias pestañas:

#### 3.1 Mods (explorador de archivos)
- Interfaz tipo administrador de archivos (carpetas, lista, nombre, tamaño, fecha).
- El admin puede subir archivos (`.jar` y otros).
- Los miembros pueden descargarlos.
- Posibilidad de añadir una nota por mod, como instalarlo etc(cliente / servidor / opcional).
- Restricciones de subida configuradas (tamaño máximo y tipos permitidos).

#### 3.2 Media
Conexion a carpeta externa tipo drive, todo lo que subas se sube a esa carpeta siempre que tengas los permisos
- Galería de clips y vídeos de momentos destacados.
- Cualquier miembro puede subir contenido.
- Vista previa y reproducción en la propia web.

#### 3.3 Chat
- Chat interno del servidor.
- Indicador de miembros activos.
- Integración con Discord: ver quién está conectado y enlazar a un canal de voz para iniciar una llamada.
- Requiere un bot de Discord y que cada miembro vincule su cuenta (OAuth de Discord).

#### 3.4 Misiones
- Misiones basadas en logros (advancements) de Minecraft.
- Validación de logros mediante un plugin/mod en el servidor que envía el progreso a la API, o lectura de `world/advancements/<uuid>.json` si se tiene acceso al servidor.
- Estado de cada misión por jugador.

#### 3.5 Normas
- Texto de normas visible para todos los miembros.
- Solo editable por el admin (creador del servidor).

## Roles

- **Admin:** creador del servidor. Gestiona mods, normas, miembros e integración con Discord.
- **Miembro:** accede al servidor, descarga mods, sube media, usa el chat y ve misiones y normas.

## Arquitectura y decisiones

- **Web externa a los servidores de Minecraft:** CraftCrew no arranca ni controla procesos de Minecraft. Solo gestiona la información, los archivos y la comunicación con los miembros.
- **Validación de logros:** requiere que el dueño del servidor instale un plugin/mod que envíe el progreso a la API con un token.

### Almacenamiento de archivos

- **Fase inicial (local):** disco del servidor, fuera del directorio público (`storage/servers/{id}/...`). Las descargas pasan por PHP.
- **Producción:** migrar a almacenamiento compatible con S3 (Cloudflare R2, Backblaze B2 o AWS S3). En local se puede probar con MinIO.
- **Capa de abstracción `Storage`** con `put`, `get`, `delete` y `url`, para cambiar de disco a S3 sin tocar el resto de la aplicación.
- **Mods:** guardar SHA-256 para detectar duplicados y comprobar integridad.
- **Media (vídeos):** alojar en S3/R2 con compresión FFmpeg (MP4 H.264), o enlazar clips de Discord/YouTube/Twitch como alternativa más barata.

### Subida de archivos grandes

- Subida por **fragmentos** desde React (trozos de 5-10 MB, con reanudación si se corta).
- Ajustes de `upload_max_filesize` y `post_max_size` en PHP como base.
- Subida directa a S3 mediante URL firmada en producción.

### Tabla `files` (MySQL)

`id`, `server_id`, `folder_id`, `name`, `storage_key`, `size`, `mime`, `sha256`, `uploaded_by`, `created_at`.

## Preguntas abiertas

- ¿Qué proveedor de almacenamiento usar en producción (R2, B2 o S3)?
- ¿Se aceptan enlaces externos (YouTube/Twitch/Discord) en Media además de subidas propias?

## Futuro

- Soporte para otros juegos.
- Notificaciones en tiempo real.
- Estadísticas de jugadores.
