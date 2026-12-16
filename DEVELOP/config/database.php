<?php
$local = __DIR__ . '/database.local.php';
if (!getenv('TAMANKATA_DSN') && is_file($local)) return require $local;
return [
    'dsn' => getenv('TAMANKATA_DSN') ?: 'mysql:host=127.0.0.1;port=3306;dbname=belajar_anak;charset=utf8mb4',
    'user' => getenv('TAMANKATA_DB_USER') ?: 'root',
    'password' => getenv('TAMANKATA_DB_PASSWORD') ?: '',
];
