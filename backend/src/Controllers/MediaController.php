<?php
declare(strict_types=1);

final class MediaController
{
    public static function list(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);
        out(['media' => all(
            'SELECT md.id, md.title, md.mime, md.size, md.uploaded_by, md.created_at, u.username AS uploader
             FROM media md JOIN users u ON u.id = md.uploaded_by
             WHERE md.server_id = ? ORDER BY md.created_at DESC, md.id DESC',
            [$sid]
        )]);
    }

    public static function upload(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);

        $f = $_FILES['file'] ?? null;
        if (!$f || $f['error'] !== UPLOAD_ERR_OK) {
            fail('No se recibió el archivo o supera el límite del servidor');
        }
        if ($f['size'] > cfg('max_media_mb') * 1048576) {
            fail('El archivo supera el tamaño máximo');
        }
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, cfg('allowed_media_ext'), true)) {
            fail('Tipo de archivo no permitido');
        }
        $title = mb_substr(trim((string) (body()['title'] ?? '')), 0, 120);
        if ($title === '') {
            fail('Pon un título al clip');
        }

        $key = Storage::newKey("servers/$sid/media", $ext);
        Storage::store($f['tmp_name'], $key);
        $mime = mime_content_type(Storage::path($key)) ?: 'application/octet-stream';

        q('INSERT INTO media (server_id, title, storage_key, size, mime, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)', [
            $sid, $title, $key, $f['size'], $mime, $user['id'],
        ]);
        log_activity($sid, $user['id'], 'media_upload', $title);
        out(['id' => (int) db()->lastInsertId()], 201);
    }

    public static function stream(int $id): void
    {
        $user = need_me();
        $m = one('SELECT server_id, storage_key, mime, size FROM media WHERE id = ?', [$id])
            ?? fail('Clip no encontrado', 404);
        need_member((int) $m['server_id'], $user);

        $path = Storage::path($m['storage_key']);
        if (!is_file($path)) {
            fail('El clip ya no existe en el disco', 410);
        }
        header('Content-Type: ' . $m['mime']);
        header('Content-Length: ' . filesize($path));
        header('Accept-Ranges: none');
        readfile($path);
        exit;
    }

    public static function delete(int $id): void
    {
        $user = need_me();
        $m = one('SELECT server_id, storage_key, uploaded_by, title FROM media WHERE id = ?', [$id])
            ?? fail('Clip no encontrado', 404);
        $role = need_member((int) $m['server_id'], $user);
        if ((int) $m['uploaded_by'] !== (int) $user['id'] && $role !== 'admin') {
            fail('Solo quien lo subió o el admin puede borrarlo', 403);
        }
        q('DELETE FROM media WHERE id = ?', [$id]);
        Storage::delete($m['storage_key']);
        log_activity((int) $m['server_id'], $user['id'], 'media_delete', $m['title']);
        out(['ok' => true]);
    }
}
