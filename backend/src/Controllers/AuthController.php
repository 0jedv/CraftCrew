<?php
declare(strict_types=1);

final class AuthController
{
    public static function register(): void
    {
        $b = body();
        $username = trim((string) ($b['username'] ?? ''));
        $email = strtolower(trim((string) ($b['email'] ?? '')));
        $password = (string) ($b['password'] ?? '');

        if (!preg_match('/^[\p{L}\p{N}_.-]{3,24}$/u', $username)) {
            fail('El usuario tiene de 3 a 24 caracteres: letras, números, _ . -');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            fail('El email no es válido');
        }
        if (strlen($password) < 8) {
            fail('La contraseña necesita al menos 8 caracteres');
        }
        if (one('SELECT id FROM users WHERE email = ? OR username = ?', [$email, $username])) {
            fail('Ese usuario o email ya existe', 409);
        }

        q('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [
            $username,
            $email,
            password_hash($password, PASSWORD_DEFAULT),
        ]);
        session_regenerate_id(true);
        $_SESSION['uid'] = (int) db()->lastInsertId();
        out(['user' => me()], 201);
    }

    public static function login(): void
    {
        $b = body();
        $email = strtolower(trim((string) ($b['email'] ?? '')));
        $password = (string) ($b['password'] ?? '');

        $user = one('SELECT id, password_hash FROM users WHERE email = ?', [$email]);
        if (!$user || !password_verify($password, $user['password_hash'])) {
            fail('Email o contraseña incorrectos', 401);
        }
        session_regenerate_id(true);
        $_SESSION['uid'] = (int) $user['id'];
        out(['user' => me()]);
    }

    public static function logout(): void
    {
        $_SESSION = [];
        session_destroy();
        out(['ok' => true]);
    }

    public static function me(): void
    {
        out(['user' => me()]);
    }

    public static function updateProfile(): void
    {
        $user = need_me();
        $b = body();
        $username = trim((string) ($b['username'] ?? ''));
        $email = strtolower(trim((string) ($b['email'] ?? '')));

        if (!preg_match('/^[\p{L}\p{N}_.-]{3,24}$/u', $username)) {
            fail('El usuario tiene de 3 a 24 caracteres: letras, números, _ . -');
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            fail('El email no es válido');
        }
        if (one('SELECT id FROM users WHERE (email = ? OR username = ?) AND id <> ?', [$email, $username, $user['id']])) {
            fail('Ese usuario o email ya existe', 409);
        }
        q('UPDATE users SET username = ?, email = ? WHERE id = ?', [$username, $email, $user['id']]);
        out(['user' => me()]);
    }

    public static function changePassword(): void
    {
        $user = need_me();
        $b = body();
        $current = (string) ($b['current_password'] ?? '');
        $new = (string) ($b['new_password'] ?? '');

        $row = one('SELECT password_hash FROM users WHERE id = ?', [$user['id']]);
        if (!$row || !password_verify($current, $row['password_hash'])) {
            fail('La contraseña actual no es correcta', 403);
        }
        if (strlen($new) < 8) {
            fail('La contraseña nueva necesita al menos 8 caracteres');
        }
        q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $user['id']]);
        out(['ok' => true]);
    }
}
