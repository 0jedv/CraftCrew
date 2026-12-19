<?php
declare(strict_types=1);

/**
 * Almacenamiento en disco. Para pasar a S3/R2 basta con cambiar estos métodos
 * manteniendo las mismas firmas.
 */
final class Storage
{
    public static function path(string $key): string
    {
        return cfg('storage_dir') . '/' . $key;
    }

    public static function newKey(string $prefix, string $ext): string
    {
        return $prefix . '/' . bin2hex(random_bytes(16)) . ($ext !== '' ? '.' . $ext : '');
    }

    public static function store(string $tmp, string $key): void
    {
        $dest = self::path($key);
        if (!is_dir(dirname($dest))) {
            mkdir(dirname($dest), 0775, true);
        }
        if (!move_uploaded_file($tmp, $dest)) {
            fail('No se pudo guardar el archivo', 500);
        }
    }

    public static function delete(string $key): void
    {
        @unlink(self::path($key));
    }
}
