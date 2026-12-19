<?php
declare(strict_types=1);

final class MissionController
{
    public static function list(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);

        $missions = all(
            'SELECT mi.id, mi.title, mi.description, mi.advancement,
                    (SELECT COUNT(*) FROM mission_completions c WHERE c.mission_id = mi.id) AS done_count,
                    EXISTS(SELECT 1 FROM mission_completions c WHERE c.mission_id = mi.id AND c.user_id = ?) AS mine
             FROM missions mi WHERE mi.server_id = ? ORDER BY mi.created_at, mi.id',
            [$user['id'], $sid]
        );
        foreach ($missions as &$m) {
            $m['mine'] = (bool) $m['mine'];
        }
        unset($m);

        out([
            'missions' => $missions,
            'members' => (int) one('SELECT COUNT(*) AS n FROM server_members WHERE server_id = ?', [$sid])['n'],
        ]);
    }

    public static function create(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);
        $b = body();
        $title = trim((string) ($b['title'] ?? ''));
        $description = trim((string) ($b['description'] ?? ''));
        $advancement = trim((string) ($b['advancement'] ?? '')) ?: null;

        if (mb_strlen($title) < 3 || mb_strlen($title) > 120) {
            fail('El título necesita entre 3 y 120 caracteres');
        }
        q('INSERT INTO missions (server_id, title, description, advancement, created_by) VALUES (?, ?, ?, ?, ?)', [
            $sid, $title, mb_substr($description, 0, 500), $advancement, $user['id'],
        ]);
        log_activity($sid, $user['id'], 'mission_create', $title);
        out(['id' => (int) db()->lastInsertId()], 201);
    }

    public static function toggle(int $id): void
    {
        $user = need_me();
        $m = one('SELECT server_id FROM missions WHERE id = ?', [$id]) ?? fail('Misión no encontrada', 404);
        need_member((int) $m['server_id'], $user);

        $done = one('SELECT 1 FROM mission_completions WHERE mission_id = ? AND user_id = ?', [$id, $user['id']]);
        if ($done) {
            q('DELETE FROM mission_completions WHERE mission_id = ? AND user_id = ?', [$id, $user['id']]);
        } else {
            q('INSERT INTO mission_completions (mission_id, user_id) VALUES (?, ?)', [$id, $user['id']]);
        }
        out(['done' => !$done]);
    }
}
