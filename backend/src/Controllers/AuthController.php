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
}
