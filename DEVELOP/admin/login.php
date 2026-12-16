<?php
require __DIR__ . '/../config/bootstrap.php';
if (role() === 'admin') go('admin/');
if (role()) go();
$path = 'admin/login.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    checkPost();
    $now = time();
    $tries = array_values(array_filter($_SESSION['admin_tries'] ?? [], fn($t) => $t > $now - 60));
    if (count($tries) >= 8) flash('Tunggu satu menit sebelum mencoba lagi.', $path);
    $tries[] = $now;
    $_SESSION['admin_tries'] = $tries;

    $account = sql(
        "SELECT * FROM pengguna WHERE email=? AND peran='admin'",
        [strtolower(trim(post('email')))]
    )->fetch(PDO::FETCH_ASSOC);
    if (!$account || !password_verify(post('password'), $account['password_hash'])) {
        flash('Email atau kata sandi kurang tepat.', $path);
    }
    signin('admin', (int)$account['id_pengguna'], $account['nama']);
}
begin('Masuk admin', 'account-page', true);
?>
<section class="panel narrow">
    <h1>Masuk admin</h1>
    <form method="post" class="stack">
        <?php token(); ?>
        <label>Email<input type="email" name="email" autocomplete="username" maxlength="100" required></label>
        <label>Kata sandi<input type="password" name="password" autocomplete="current-password" required></label>
        <button>Masuk</button>
    </form>
    <p><a href="<?= e(url()) ?>">Kembali ke TamanKata</a></p>
</section>
<?php endPage(); ?>