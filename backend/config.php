<?php
return [
    'db' => [
        'dsn' => 'mysql:host=' . (getenv('DB_HOST') ?: '127.0.0.1') . ';dbname=' . (getenv('DB_NAME') ?: 'craftcrew') . ';charset=utf8mb4',
        'user' => getenv('DB_USER') ?: 'root',
        'pass' => getenv('DB_PASS') ?: '',
    ],
    'storage_dir' => __DIR__ . '/storage',
    'max_mod_mb' => 200,
    'max_media_mb' => 500,
    'allowed_mod_ext' => ['jar', 'zip', 'mcpack', 'mcaddon', 'mrpack', 'json', 'toml', 'cfg', 'txt', 'md'],
    'allowed_media_ext' => ['mp4', 'webm', 'mov', 'png', 'jpg', 'jpeg', 'gif'],
    'online_minutes' => 5,
];
