<?php
declare(strict_types=1);

function cfg(string $key): mixed
{
    static $config = null;
    $config ??= require __DIR__ . '/../config.php';
    return $config[$key];
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = cfg('db');
        $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

function q(string $sql, array $params = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}

function one(string $sql, array $params = []): ?array
{
    return q($sql, $params)->fetch() ?: null;
}

function all(string $sql, array $params = []): array
{
    return q($sql, $params)->fetchAll();
}

function out(mixed $data, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $code = 400): never
{
    out(['error' => $message], $code);
}

function body(): array
{
    if (str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        $data = json_decode(file_get_contents('php://input') ?: '[]', true);
        return is_array($data) ? $data : [];
    }
    return $_POST;
}

function me(): ?array
{
    $id = $_SESSION['uid'] ?? null;
    if (!$id) {
        return null;
    }
    $user = one('SELECT id, username, email FROM users WHERE id = ?', [$id]);
    if ($user) {
        q('UPDATE users SET last_seen_at = NOW() WHERE id = ?', [$id]);
    }
    return $user;
}

function need_me(): array
{
    return me() ?? fail('Necesitas iniciar sesión', 401);
}

function role_in(int $serverId, int $userId): ?string
{
    return one('SELECT role FROM server_members WHERE server_id = ? AND user_id = ?', [$serverId, $userId])['role'] ?? null;
}

function log_activity(int $serverId, int $userId, string $action, string $detail = ''): void
{
    q('INSERT INTO activity_log (server_id, user_id, action, detail) VALUES (?, ?, ?, ?)', [
        $serverId, $userId, $action, mb_substr($detail, 0, 255),
    ]);
}

function need_member(int $serverId, array $user, bool $admin = false): string
{
    $role = role_in($serverId, (int) $user['id']) ?? fail('No eres miembro de este servidor', 403);
    if ($admin && $role !== 'admin') {
        fail('Solo el admin puede hacer esto', 403);
    }
    return $role;
}
