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
- Posibilidad de añadir una nota por mod (cliente / servidor / opcional).
- Restricciones de subida configuradas (tamaño máximo y tipos permitidos).

#### 3.2 Media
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

## Preguntas abiertas

- ¿La web arranca el proceso del servidor de Minecraft o solo lo coordina un servidor externo?
- ¿Cómo se hará el almacenamiento de archivos grandes (mods, vídeos)?
- ¿Se necesita subida por fragmentos para ficheros grandes?

## Futuro

- Soporte para otros juegos.
- Notificaciones en tiempo real.
- Estadísticas de jugadores.
