<?php
require __DIR__ . '/config/bootstrap.php';
require __DIR__ . '/skor/data.php';
if (role() === 'admin') go('admin/');
$loginError = $_SESSION['login_error'] ?? null;
unset($_SESSION['login_error']);
begin(role() ? 'Beranda' : 'Selamat datang', role() === 'anak' ? 'home-page' : 'login-page');
?>
<?php if (!role()): ?>
    <section class="welcome">
        <section class="hero welcome-hero" aria-labelledby="welcome-title">
            <div class="welcome-copy">
                <p class="tagline">Belajar, Bermain, dan Bertumbuh!</p>
                <h1 id="welcome-title">Selamat Datang di TamanKata!</h1>
                <p>Ayo kenal huruf, baca kata, dan hitung benda sambil bermain di taman.</p>
            </div>
            <div class="welcome-mascot">
                <div class="garden" role="img" aria-label="Nara si kelinci di kebun bunga">
                    <span class="garden-flower" aria-hidden="true">🌷</span>
                    <span aria-hidden="true">🐰</span>
                    <span class="garden-flower" aria-hidden="true">🌻</span>
                </div>
                <p class="mascot">Nara si Kelinci</p>
            </div>
        </section>
        <form class="panel stack<?= $loginError ? ' login-error' : '' ?>" method="post" action="<?= e(url('akun/login.php')) ?>">
            <h2>Masuk ke taman</h2>
            <?php if ($loginError): ?>
                <p class="login-error-message" id="login-error-message" role="alert">
                    <span aria-hidden="true">🌱</span> <?= e($loginError['message'] ?? '') ?>
                </p>
            <?php endif; ?>
            <?php token(); ?>
            <label>Nama pengguna<input name="nama" autocomplete="username" required maxlength="50" placeholder="Nama yang kamu daftarkan" value="<?= e($loginError['name'] ?? '') ?>" <?= $loginError ? 'aria-describedby="login-error-message"' : '' ?>></label>
            <?php avatarChoices($loginError['avatar'] ?? '', false); ?>
            <label>PIN<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" autocomplete="current-password" required maxlength="6" placeholder="4–6 angka" <?= $loginError ? 'aria-describedby="login-error-message"' : '' ?>></label>
            <button>Mulai Petualangan</button>
            <a href="<?= e(url('akun/daftar.php')) ?>">Daftar akun</a>
        </form>
    </section>
<?php else:
    $name = $_SESSION['user']['name'];
    $greetingName = mb_strtoupper(mb_substr($name, 0, 1)) . mb_substr($name, 1);
    $scores = sql('SELECT skor FROM percobaan_kuis WHERE id_anak=? AND waktu_selesai IS NOT NULL', [uid()])->fetchAll(PDO::FETCH_COLUMN);
?>
    <section class="home-overview" aria-label="Beranda anak">
        <div class="hero home-greeting">
            <div class="home-greeting-copy">
                <p class="tagline">Belajar, Bermain, dan Bertumbuh!</p>
                <h1>Halo, <?= e($greetingName) ?>!</h1>
                <p>Ayo belajar dan bermain hari ini!</p>
            </div>
            <div class="home-avatar" aria-hidden="true">
                <span class="home-avatar-face"><?= avatar($_SESSION['user']['avatar']) ?></span>
                <span class="avatar-flower">🌼</span><span class="avatar-leaf">🍃</span>
            </div>
        </div>
        <section class="panel home-progress">
            <h2>Pencapaianku</h2>
            <dl class="home-stats">
                <div>
                    <dt><span aria-hidden="true">⭐</span> Bintang</dt>
                    <dd><?= array_sum(array_map('stars', $scores)) ?></dd>
                </div>
                <div>
                    <dt><span aria-hidden="true">🏅</span> Skor terbaik</dt>
                    <dd><?= $scores ? (int)max($scores) : '—' ?></dd>
                </div>
            </dl>
            <div class="home-progress-links">
                <a href="<?= e(url('skor/')) ?>">Skor Saya</a>
                <a href="<?= e(url('skor/leaderboard.php')) ?>">Papan peringkat</a>
            </div>
            <?php if ($scores): ?><p class="home-rank">Peringkatmu <?= quizRank((int)max($scores)) ?></p><?php endif; ?>
        </section>
    </section>

    <section aria-labelledby="home-adventures">
        <h2 id="home-adventures">Pilih petualanganmu</h2>
        <div class="cards home-cards">
            <?php foreach (
                [
                    ['📚', 'Desa Kata', 'Kenali huruf dan baca kata sederhana.', 'materi/?kategori=membaca', 'Ayo baca'],
                    ['🍎', 'Hutan Hitungan', 'Kenali angka dan hitung benda di taman.', 'materi/?kategori=berhitung', 'Ayo hitung'],
                    ['🎲', 'Taman Bermain', 'Cocokkan gambar, hitung buah, dan tebak suku kata.', 'game/', 'Ayo main']
                ] as [$icon, $title, $copy, $path, $action]
            ): ?>
                <a class="tile" href="<?= e(url($path)) ?>">
                    <span class="home-card-icon" aria-hidden="true"><?= $icon ?></span>
                    <div class="home-card-copy">
                        <h3><?= $title ?></h3>
                        <p><?= $copy ?></p>
                    </div>
                    <span class="home-card-action" aria-hidden="true"><?= $action ?></span>
                </a>
            <?php endforeach; ?>
        </div>
    </section>
<?php endif;
endPage(); ?>