<?php
declare(strict_types=1);

final class FileController
{
    public static function list(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user);

        $folderId = isset($_GET['folder']) && $_GET['folder'] !== '' ? (int) $_GET['folder'] : null;
        $crumbs = [];
        for ($id = $folderId; $id !== null;) {
            $f = one('SELECT id, name, parent_id FROM folders WHERE id = ? AND server_id = ?', [$id, $sid])
                ?? fail('Carpeta no encontrada', 404);
            array_unshift($crumbs, ['id' => (int) $f['id'], 'name' => $f['name']]);
            $id = $f['parent_id'] === null ? null : (int) $f['parent_id'];
        }

        out([
            'crumbs' => $crumbs,
            'folders' => all(
                'SELECT id, name, note, created_at FROM folders WHERE server_id = ? AND parent_id <=> ? ORDER BY name',
                [$sid, $folderId]
            ),
            'files' => all(
                'SELECT f.id, f.name, f.size, f.mime, f.sha256, f.note, f.created_at, u.username AS uploader
                 FROM files f JOIN users u ON u.id = f.uploaded_by
                 WHERE f.server_id = ? AND f.folder_id <=> ? ORDER BY f.name',
                [$sid, $folderId]
            ),
        ]);
    }

    public static function createFolder(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);
        $b = body();
        $name = trim((string) ($b['name'] ?? ''));
        if ($name === '' || mb_strlen($name) > 120) {
            fail('El nombre de la carpeta no es válido');
        }
        $parent = self::folderId($sid, $b['parent_id'] ?? null);
        $note = mb_substr(trim((string) ($b['note'] ?? '')), 0, 500);
        q('INSERT INTO folders (server_id, parent_id, name, note) VALUES (?, ?, ?, ?)', [$sid, $parent, $name, $note]);
        log_activity($sid, $user['id'], 'folder_create', $name);
        out(['id' => (int) db()->lastInsertId()], 201);
    }

    public static function updateFolder(int $id): void
    {
        $user = need_me();
        $folder = one('SELECT server_id, name FROM folders WHERE id = ?', [$id]) ?? fail('Carpeta no encontrada', 404);
        need_member((int) $folder['server_id'], $user, true);
        $note = mb_substr(trim((string) (body()['note'] ?? '')), 0, 500);
        q('UPDATE folders SET note = ? WHERE id = ?', [$note, $id]);
        log_activity((int) $folder['server_id'], $user['id'], 'folder_note', $folder['name']);
        out(['ok' => true]);
    }

    public static function upload(int $sid): void
    {
        $user = need_me();
        need_member($sid, $user, true);

        $f = $_FILES['file'] ?? null;
        if (!$f || $f['error'] !== UPLOAD_ERR_OK) {
            fail('No se recibió el archivo o supera el límite del servidor');
        }
        if ($f['size'] > cfg('max_mod_mb') * 1048576) {
            fail('El archivo supera el tamaño máximo');
        }
        $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, cfg('allowed_mod_ext'), true)) {
            fail('Tipo de archivo no permitido');
        }

        $b = body();
        $folderId = self::folderId($sid, $b['folder_id'] ?? null);
        $note = mb_substr(trim((string) ($b['note'] ?? '')), 0, 500);
        $name = mb_substr(basename($f['name']), 0, 200);
        $sha = hash_file('sha256', $f['tmp_name']);

        if (one('SELECT id FROM files WHERE server_id = ? AND sha256 = ?', [$sid, $sha])) {
            fail('Ese archivo ya está subido en este servidor', 409);
        }

        $key = Storage::newKey("servers/$sid", $ext);
        Storage::store($f['tmp_name'], $key);
        q('INSERT INTO files (server_id, folder_id, name, storage_key, size, mime, sha256, note, uploaded_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [
            $sid, $folderId, $name, $key, $f['size'],
            $f['type'] ?: 'application/octet-stream', $sha, $note, $user['id'],
        ]);
        log_activity($sid, $user['id'], 'file_upload', $name);
        out(['id' => (int) db()->lastInsertId()], 201);
    }

    public static function download(int $id): void
    {
        $user = need_me();
        $f = one('SELECT server_id, name, storage_key, mime FROM files WHERE id = ?', [$id])
            ?? fail('Archivo no encontrado', 404);
        need_member((int) $f['server_id'], $user);

        $path = Storage::path($f['storage_key']);
        if (!is_file($path)) {
            fail('El archivo ya no existe en el disco', 410);
        }
        header('Content-Type: ' . $f['mime']);
        header('Content-Length: ' . filesize($path));
        header("Content-Disposition: attachment; filename*=UTF-8''" . rawurlencode($f['name']));
        readfile($path);
        exit;
    }

    public static function deleteFolder(int $id): void
    {
        $user = need_me();
        $folder = one('SELECT server_id FROM folders WHERE id = ?', [$id]) ?? fail('Carpeta no encontrada', 404);
        need_member((int) $folder['server_id'], $user, true);

        $ids = [$id];
        for ($i = 0; $i < count($ids); $i++) {
            foreach (all('SELECT id FROM folders WHERE parent_id = ?', [$ids[$i]]) as $child) {
                $ids[] = (int) $child['id'];
            }
        }
        $marks = implode(',', array_fill(0, count($ids), '?'));
        $keys = array_column(all("SELECT storage_key FROM files WHERE folder_id IN ($marks)", $ids), 'storage_key');

        q('DELETE FROM folders WHERE id = ?', [$id]);
        foreach ($keys as $key) {
            Storage::delete($key);
        }
        log_activity((int) $folder['server_id'], $user['id'], 'folder_delete', $folder['name']);
        out(['ok' => true]);
    }

    public static function delete(int $id): void
    {
        $user = need_me();
        $f = one('SELECT server_id, storage_key, name FROM files WHERE id = ?', [$id])
            ?? fail('Archivo no encontrado', 404);
        need_member((int) $f['server_id'], $user, true);
        q('DELETE FROM files WHERE id = ?', [$id]);
        Storage::delete($f['storage_key']);
        log_activity((int) $f['server_id'], $user['id'], 'file_delete', $f['name']);
        out(['ok' => true]);
    }

    private static function folderId(int $sid, mixed $raw): ?int
    {
        if ($raw === null || $raw === '') {
            return null;
        }
        $id = (int) $raw;
        one('SELECT id FROM folders WHERE id = ? AND server_id = ?', [$id, $sid]) ?? fail('Carpeta no encontrada', 404);
        return $id;
    }
}
