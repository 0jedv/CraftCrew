<?php
declare(strict_types=1);

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

require __DIR__ . '/../src/helpers.php';
require __DIR__ . '/../src/Storage.php';
foreach (glob(__DIR__ . '/../src/Controllers/*.php') as $file) {
    require $file;
}

$routes = [
    ['POST', '#^/api/auth/register$#', [AuthController::class, 'register']],
    ['POST', '#^/api/auth/login$#', [AuthController::class, 'login']],
    ['POST', '#^/api/auth/logout$#', [AuthController::class, 'logout']],
    ['GET', '#^/api/auth/me$#', [AuthController::class, 'me']],
    ['PUT', '#^/api/auth/profile$#', [AuthController::class, 'updateProfile']],
    ['PUT', '#^/api/auth/password$#', [AuthController::class, 'changePassword']],

    ['GET', '#^/api/servers$#', [ServerController::class, 'index']],
    ['POST', '#^/api/servers$#', [ServerController::class, 'create']],
    ['POST', '#^/api/servers/join$#', [ServerController::class, 'join']],
    ['GET', '#^/api/servers/(\d+)$#', [ServerController::class, 'show']],
    ['GET', '#^/api/servers/(\d+)/rules$#', [ServerController::class, 'getRules']],
    ['PUT', '#^/api/servers/(\d+)/rules$#', [ServerController::class, 'updateRules']],
    ['PUT', '#^/api/servers/(\d+)/media-link$#', [ServerController::class, 'updateMediaLink']],

    ['GET', '#^/api/servers/(\d+)/files$#', [FileController::class, 'list']],
    ['POST', '#^/api/servers/(\d+)/folders$#', [FileController::class, 'createFolder']],
    ['POST', '#^/api/servers/(\d+)/files$#', [FileController::class, 'upload']],
    ['GET', '#^/api/files/(\d+)/download$#', [FileController::class, 'download']],
    ['DELETE', '#^/api/files/(\d+)$#', [FileController::class, 'delete']],
    ['PUT', '#^/api/folders/(\d+)$#', [FileController::class, 'updateFolder']],
    ['DELETE', '#^/api/folders/(\d+)$#', [FileController::class, 'deleteFolder']],

    ['GET', '#^/api/servers/(\d+)/media$#', [MediaController::class, 'list']],
    ['POST', '#^/api/servers/(\d+)/media$#', [MediaController::class, 'upload']],
    ['GET', '#^/api/media/(\d+)/file$#', [MediaController::class, 'stream']],
    ['DELETE', '#^/api/media/(\d+)$#', [MediaController::class, 'delete']],

    ['GET', '#^/api/servers/(\d+)/messages$#', [ChatController::class, 'list']],
    ['POST', '#^/api/servers/(\d+)/messages$#', [ChatController::class, 'post']],

    ['GET', '#^/api/servers/(\d+)/missions$#', [MissionController::class, 'list']],
    ['POST', '#^/api/servers/(\d+)/missions$#', [MissionController::class, 'create']],
    ['POST', '#^/api/missions/(\d+)/toggle$#', [MissionController::class, 'toggle']],

    ['GET', '#^/api/servers/(\d+)/events$#', [EventsController::class, 'index']],
    ['POST', '#^/api/servers/(\d+)/events$#', [EventsController::class, 'create']],
    ['DELETE', '#^/api/events/(\d+)$#', [EventsController::class, 'delete']],
    ['POST', '#^/api/events/(\d+)/vote$#', [EventsController::class, 'vote']],

    ['GET', '#^/api/servers/(\d+)/activity$#', [ActivityController::class, 'index']],
];

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

foreach ($routes as [$verb, $pattern, $handler]) {
    if ($verb !== $_SERVER['REQUEST_METHOD'] || !preg_match($pattern, $path, $matches)) {
        continue;
    }
    array_shift($matches);
    call_user_func_array($handler, array_map('intval', $matches));
    exit;
}

fail('Ruta no encontrada', 404);
