<?php
declare(strict_types=1);

final class ActivityController
{
    public static function index(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);
        out(['entries' => all(
            'SELECT a.id, a.action, a.detail, a.created_at, u.username
             FROM activity_log a JOIN users u ON u.id = a.user_id
             WHERE a.server_id = ? ORDER BY a.id DESC LIMIT 100',
            [$sid]
        )]);
    }
}
