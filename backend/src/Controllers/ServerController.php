<?php
declare(strict_types=1);

final class ServerController
{
    public static function index(): void
    {
        $user = need_me();
        out(['servers' => all(
            'SELECT s.id, s.name, s.description, s.invite_code, m.role
             FROM servers s JOIN server_members m ON m.server_id = s.id
             WHERE m.user_id = ? ORDER BY s.created_at DESC',
            [$user['id']]
        )]);
    }

    public static function create(): void
    {
        $user = need_me();
        $b = body();
        $name = trim((string) ($b['name'] ?? ''));
        $description = trim((string) ($b['description'] ?? ''));

        if (mb_strlen($name) < 3 || mb_strlen($name) > 40) {
            fail('El nombre necesita entre 3 y 40 caracteres');
        }
        if (mb_strlen($description) > 300) {
            fail('La descripción es demasiado larga');
        }

        $pdo = db();
        $pdo->beginTransaction();
        q('INSERT INTO servers (owner_id, name, description, invite_code) VALUES (?, ?, ?, ?)', [
            $user['id'], $name, $description, bin2hex(random_bytes(5)),
        ]);
        $id = (int) $pdo->lastInsertId();
        q('INSERT INTO server_members (server_id, user_id, role) VALUES (?, ?, ?)', [$id, $user['id'], 'admin']);
        $pdo->commit();
        log_activity($id, $user['id'], 'server_create', $name);

        out(['id' => $id], 201);
    }

    public static function join(): void
    {
        $user = need_me();
        $code = strtolower(trim((string) (body()['code'] ?? '')));
        $server = one('SELECT id FROM servers WHERE invite_code = ?', [$code]) ?? fail('Código no válido', 404);
        $st = q('INSERT IGNORE INTO server_members (server_id, user_id, role) VALUES (?, ?, ?)', [
            $server['id'], $user['id'], 'member',
        ]);
        if ($st->rowCount() > 0) {
            log_activity((int) $server['id'], $user['id'], 'member_join');
        }
        out(['id' => (int) $server['id']]);
    }

    public static function show(int $sid): void
    {
        $user = need_me();
        $role = need_member($sid, $user);
        $server = one('SELECT id, name, description, invite_code, media_url FROM servers WHERE id = ?', [$sid]);
        $minutes = (int) cfg('online_minutes');
        $members = all(
            "SELECT u.id, u.username, m.role,
                    (u.last_seen_at >= NOW() - INTERVAL {$minutes} MINUTE) AS online
             FROM server_members m JOIN users u ON u.id = m.user_id
             WHERE m.server_id = ? ORDER BY m.role, u.username",
            [$sid]
        );
        foreach ($members as &$m) {
            $m['online'] = (bool) $m['online'];
        }
        unset($m);
        out(['server' => $server + ['role' => $role], 'members' => $members]);
    }

    public static function getRules(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);
        $rules = one('SELECT body, updated_at FROM rules WHERE server_id = ?', [$sid]);
        out(['body' => $rules['body'] ?? '', 'updated_at' => $rules['updated_at'] ?? null]);
    }

    public static function updateRules(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);
        $text = trim((string) (body()['body'] ?? ''));
        if (mb_strlen($text) > 10000) {
            fail('Las normas son demasiado largas');
        }
        q('INSERT INTO rules (server_id, body) VALUES (?, ?) ON DUPLICATE KEY UPDATE body = ?', [$sid, $text, $text]);
        log_activity($sid, $user['id'], 'rules_update');
        out(['ok' => true]);
    }

    public static function updateMediaLink(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);
        $url = trim((string) (body()['url'] ?? ''));
        if ($url === '') {
            q('UPDATE servers SET media_url = NULL WHERE id = ?', [$sid]);
            log_activity($sid, $user['id'], 'media_link_clear');
            out(['media_url' => null]);
        }
        if (strlen($url) > 500 || !filter_var($url, FILTER_VALIDATE_URL)) {
            fail('El enlace no es válido');
        }
        $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
        if (!in_array($scheme, ['http', 'https'], true)) {
            fail('El enlace debe empezar por https://');
        }
        q('UPDATE servers SET media_url = ? WHERE id = ?', [$url, $sid]);
        log_activity($sid, $user['id'], 'media_link_set', $url);
        out(['media_url' => $url]);
    }
}
