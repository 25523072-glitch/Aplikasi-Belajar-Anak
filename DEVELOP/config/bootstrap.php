<?php

declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');
session_start([
    'use_strict_mode' => 1,
    'cookie_httponly' => 1,
    'cookie_samesite' => 'Lax',
    'cookie_secure' => getenv('TAMANKATA_HTTPS') === '1' || !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'
]);
header('Cache-Control: no-store');
if (($_SESSION['user']['role'] ?? '') === 'pendamping') {
    $_SESSION = [];
    session_regenerate_id(true);
}
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));
const AVATARS = ['kelinci' => '🐰', 'rubah' => '🦊', 'kucing' => '🐱', 'panda' => '🐼'];

function db(): PDO
{
    static $pdo;
    if (!$pdo) {
        $config = require __DIR__ . '/database.php';
        try {
            $pdo = new PDO($config['dsn'], $config['user'], $config['password'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]);
            $pdo->exec("SET time_zone = '+07:00'");
        } catch (PDOException $e) {
            http_response_code(503);
            exit('Database belum dapat diakses. Periksa pengaturan XAMPP dan panduan README.');
        }
    }
    return $pdo;
}
function sql(string $query, array $params = []): PDOStatement
{
    $statement = db()->prepare($query);
    $statement->execute($params);
    return $statement;
}
function url(string $path = ''): string
{
    $base = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME']));
    if (in_array(basename($base), ['akun', 'materi', 'kuis', 'game', 'skor', 'admin'], true)) {
        $base = str_replace(chr(92), '/', dirname($base));
    }
    return rtrim($base, '/') . '/' . $path;
}
function go(string $path = ''): never
{
    header('Location: ' . url($path), true, 303);
    exit;
}
function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
function role(): string
{
    return $_SESSION['user']['role'] ?? '';
}
function uid(): int
{
    return (int) ($_SESSION['user']['id'] ?? 0);
}
function guard(string $role): void
{
    if (role() !== $role) {
        http_response_code(403);
        exit('Halaman ini memerlukan akun yang sesuai.');
    }
}
function post(string $key): string
{
    return is_string($_POST[$key] ?? null) ? $_POST[$key] : '';
}
function getId(): int
{
    return (int) filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
}
function checkPost(): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($_SESSION['csrf'], post('csrf'))) {
        http_response_code(403);
        exit('Formulir sudah tidak berlaku. Buka ulang halaman.');
    }
}
function token(): void
{
    echo '<input type="hidden" name="csrf" value="' . e($_SESSION['csrf']) . '">';
}
function signin(string $role, int $id, string $name, string $avatar = ''): never
{
    session_regenerate_id(true);
    $_SESSION = ['csrf' => bin2hex(random_bytes(32)), 'user' => compact('role', 'id', 'name', 'avatar')];
    go($role === 'admin' ? 'admin/' : '');
}
function flash(string $message, string $path): never
{
    $_SESSION['message'] = $message;
    go($path);
}
function stars(int $score): int
{
    return $score >= 80 ? 3 : ($score >= 50 ? 2 : 1);
}
function duration(int $seconds): string
{
    return intdiv($seconds, 60) . ' mnt ' . ($seconds % 60) . ' dtk';
}
function avatar(string $key): string
{
    return AVATARS[$key] ?? '🌱';
}
function avatarChoices(string $selected = '', bool $showOptionalHint = true): void
{
    $hint = $showOptionalHint ? ' <span class="optional-label">(boleh dilewati)</span>' : '';
    echo '<fieldset><legend>Avatar' . $hint . '</legend><div class="avatars">';
    foreach (AVATARS as $key => $icon) {
        echo '<label><input type="radio" name="avatar" value="' . e($key) . '"' . ($key === $selected ? ' checked' : '')
            . '><span>' . e($icon) . '<small>' . e(ucfirst($key)) . '</small></span></label>';
    }
    echo '</div></fieldset>';
}
function begin(string $title, string $pageClass = '', bool $focused = false): void
{
    $nav = ['Beranda' => '', 'Belajar' => 'materi/', 'Bermain' => 'game/', 'Skor Saya' => 'skor/', 'Profil' => 'akun/profil.php'];
    $activePath = ['home-page' => '', 'learn-page' => 'materi/', 'play-page' => 'game/', 'scores-page' => 'skor/', 'profile-page' => 'akun/profil.php'][$pageClass] ?? null;
    $bodyClass = trim(($activePath !== null ? 'child-page ' : '') . $pageClass . ($focused ? ' focus-page' : ''));
?>
    <!doctype html>
    <html lang="id">

    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title><?= e($title) ?> | TamanKata</title>
        <link rel="stylesheet" href="<?= e(url('assets/css/style.css?v=' . filemtime(__DIR__ . '/../assets/css/style.css'))) ?>">
        <script defer src="<?= e(url('assets/js/app.js?v=' . filemtime(__DIR__ . '/../assets/js/app.js'))) ?>"></script>
        <?php if (in_array(basename(dirname($_SERVER['SCRIPT_NAME'])), ['game', 'materi', 'kuis', 'skor'], true)): ?>
            <script defer src="<?= e(url('assets/js/game.js?v=' . filemtime(__DIR__ . '/../assets/js/game.js'))) ?>"></script>
        <?php endif; ?>
    </head>

    <body class="<?= e($bodyClass) ?>">
        <header class="top">
            <div class="wrap bar"><a class="brand" href="<?= e(url()) ?>"><span>🌱</span> TamanKata</a>
                <?php if (role()): ?><nav aria-label="Navigasi utama">
                        <?php if (role() === 'anak'): foreach ($nav as $label => $path): ?><a href="<?= e(url($path)) ?>" <?= $path === $activePath ? 'aria-current="page"' : '' ?>><?= e($label) ?></a><?php endforeach;
                                                                                                                                                                                            endif; ?>
                        <form method="post" action="<?= e(url('akun/logout.php')) ?>"><?php token(); ?><button class="quiet">Keluar</button></form>
                    </nav><?php endif; ?></div>
        </header>
        <main class="wrap">
            <?php if (isset($_SESSION['message'])): ?><p class="notice" role="status"><?= e($_SESSION['message']) ?></p><?php unset($_SESSION['message']);
                                                                                                                    endif;
                                                                                                                }
                                                                                                                function endPage(): void
                                                                                                                {
                                                                                                                        ?>
        </main>
        <footer class="site-footer">
            <div class="footer-river" aria-hidden="true">
                <span class="river-tree river-tree-left"></span>
                <span class="river-tree river-tree-right"></span>
                <span class="river-log"></span>
                <span class="river-stones"></span>
                <span class="river-duck">🦆</span>
            </div>
            <div class="wrap">
                <div class="footer-main">
                    <div class="footer-identity">
                        <a class="brand" href="<?= e(url()) ?>"><span aria-hidden="true">🌱</span> TamanKata</a>
                        <p>Belajar, Bermain, dan Bertumbuh!</p>
                    </div>
                    <?php if (role() === 'anak'): ?>
                        <nav class="footer-links" aria-label="Tautan bawah">
                            <a href="<?= e(url('materi/')) ?>">Belajar</a>
                            <a href="<?= e(url('game/')) ?>">Bermain</a>
                            <a href="<?= e(url('skor/')) ?>">Skor Saya</a>
                        </nav>
                    <?php elseif (!role()): ?>
                        <nav class="footer-links" aria-label="Tautan bawah">
                            <a href="<?= e(url()) ?>">Masuk</a>
                            <a href="<?= e(url('akun/daftar.php')) ?>">Daftar akun</a>
                        </nav>
                    <?php endif; ?>
                </div>
                <div class="footer-credit"><small>Dikembangkan oleh Kelompok Ayam Sayur</small></div>
            </div>
        </footer>
    </body>

    </html>
<?php
                                                                                                                }
                                                                                                                function missing(): never
                                                                                                                {
                                                                                                                    http_response_code(404);
                                                                                                                    exit('Halaman atau data tidak ditemukan.');
                                                                                                                }
