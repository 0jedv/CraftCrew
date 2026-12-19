<?php
declare(strict_types=1);

final class EventsController
{
    public static function index(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);

        $from = (string) ($_GET['from'] ?? '');
        $to = (string) ($_GET['to'] ?? '');
        foreach ([$from, $to] as $value) {
            $d = DateTime::createFromFormat('Y-m-d', $value);
            if (!$d || $d->format('Y-m-d') !== $value) {
                fail('Fechas no válidas');
            }
        }
        if ($from > $to) {
            fail('El rango de fechas no es válido');
        }

        $events = all(
            'SELECT e.id, e.title, e.description, e.event_date,
                    TIME_FORMAT(e.event_time, \'%H:%i\') AS event_time,
                    e.created_by, e.created_at, u.username AS creator
             FROM events e JOIN users u ON u.id = e.created_by
             WHERE e.server_id = ? AND e.event_date BETWEEN ? AND ?
             ORDER BY e.event_date, e.event_time IS NULL, e.event_time, e.id',
            [$sid, $from, $to]
        );

        $votes = [];
        if ($events) {
            $ids = array_column($events, 'id');
            $marks = implode(',', array_fill(0, count($ids), '?'));
            $rows = all(
                "SELECT v.event_id, v.going, v.user_id, u.username
                 FROM event_votes v JOIN users u ON u.id = v.user_id
                 WHERE v.event_id IN ($marks) ORDER BY u.username",
                $ids
            );
            foreach ($rows as $r) {
                $votes[(int) $r['event_id']][] = $r;
            }
        }

        foreach ($events as &$e) {
            $going = [];
            $notGoing = [];
            $mine = null;
            foreach ($votes[(int) $e['id']] ?? [] as $v) {
                if ((int) $v['going'] === 1) {
                    $going[] = $v['username'];
                } else {
                    $notGoing[] = $v['username'];
                }
                if ((int) $v['user_id'] === (int) $user['id']) {
                    $mine = (int) $v['going'] === 1;
                }
            }
            $e['id'] = (int) $e['id'];
            $e['created_by'] = (int) $e['created_by'];
            $e['going'] = $going;
            $e['not_going'] = $notGoing;
            $e['mine'] = $mine;
        }
        unset($e);

        out(['events' => $events]);
    }

    public static function create(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);
        $b = body();
        $title = trim((string) ($b['title'] ?? ''));
        $description = trim((string) ($b['description'] ?? ''));
        $date = trim((string) ($b['event_date'] ?? ''));
        $time = trim((string) ($b['event_time'] ?? ''));

        if (mb_strlen($title) < 3 || mb_strlen($title) > 120) {
            fail('El título necesita entre 3 y 120 caracteres');
        }
        if (mb_strlen($description) > 500) {
            fail('La descripción es demasiado larga');
        }
        $d = DateTime::createFromFormat('Y-m-d', $date);
        if (!$d || $d->format('Y-m-d') !== $date) {
            fail('La fecha no es válida');
        }
        if ($time !== '' && !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) {
            fail('La hora no es válida');
        }

        q('INSERT INTO events (server_id, title, description, event_date, event_time, created_by) VALUES (?, ?, ?, ?, ?, ?)', [
            $sid, $title, $description, $date, $time !== '' ? $time . ':00' : null, $user['id'],
        ]);
        $id = (int) db()->lastInsertId();
        log_activity($sid, $user['id'], 'event_create', $title . ' (' . $date . ($time !== '' ? ' ' . $time : '') . ')');
        out(['id' => $id], 201);
    }

    public static function delete(int $id): void
    {
        $user = need_me();
        $event = one('SELECT server_id, title FROM events WHERE id = ?', [$id]) ?? fail('Evento no encontrado', 404);
        need_member((int) $event['server_id'], $user, true);
        q('DELETE FROM events WHERE id = ?', [$id]);
        log_activity((int) $event['server_id'], $user['id'], 'event_delete', $event['title']);
        out(['ok' => true]);
    }

    public static function vote(int $id): void
    {
        $user = need_me();
        $event = one('SELECT server_id FROM events WHERE id = ?', [$id]) ?? fail('Evento no encontrado', 404);
        need_member((int) $event['server_id'], $user);
        $going = body()['going'] ?? null;

        if ($going === null) {
            q('DELETE FROM event_votes WHERE event_id = ? AND user_id = ?', [$id, $user['id']]);
        } else {
            q('INSERT INTO event_votes (event_id, user_id, going) VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE going = VALUES(going)', [
                $id, $user['id'], $going ? 1 : 0,
            ]);
        }
        out(['ok' => true, 'going' => $going === null ? null : (bool) $going]);
    }
}
