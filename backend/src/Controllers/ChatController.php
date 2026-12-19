<?php
declare(strict_types=1);

final class ChatController
{
    private const SELECT = 'SELECT m.id, m.body, m.created_at, m.user_id, u.username
                            FROM messages m JOIN users u ON u.id = m.user_id
                            WHERE m.server_id = ?';

    public static function list(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);
        $after = (int) ($_GET['after'] ?? 0);

        if ($after > 0) {
            $rows = all(self::SELECT . ' AND m.id > ? ORDER BY m.id ASC LIMIT 200', [$sid, $after]);
        } else {
            $rows = array_reverse(all(self::SELECT . ' ORDER BY m.id DESC LIMIT 100', [$sid]));
        }
        out(['messages' => $rows]);
    }

    public static function post(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);
        $text = trim((string) (body()['body'] ?? ''));
        if ($text === '' || mb_strlen($text) > 1000) {
            fail('El mensaje debe tener entre 1 y 1000 caracteres');
        }
        q('INSERT INTO messages (server_id, user_id, body) VALUES (?, ?, ?)', [$sid, $user['id'], $text]);
        $message = one(self::SELECT . ' AND m.id = ?', [$sid, db()->lastInsertId()]);
        out(['message' => $message], 201);
    }
}
