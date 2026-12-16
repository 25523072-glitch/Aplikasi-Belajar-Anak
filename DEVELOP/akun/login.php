<?php
require __DIR__ . '/../config/bootstrap.php';
checkPost();
if (role()) go();
$name = trim(post('nama'));
$choice = post('avatar');
$retry = ['name' => mb_substr($name, 0, 50), 'avatar' => ''];
if (!isset(AVATARS[$choice])) {
    $_SESSION['login_error'] = $retry + ['message' => 'Pilih satu avatar dulu, ya!'];
    go();
}
$now = time();
$tries = array_values(array_filter($_SESSION['child_tries'] ?? [], fn($t) => $t > $now - 60));
if (count($tries) >= 8) flash('Tunggu satu menit sebelum mencoba lagi.', '');
$tries[] = $now;
$_SESSION['child_tries'] = $tries;
$row = sql('SELECT * FROM anak WHERE nama_pengguna=?', [$name])->fetch(PDO::FETCH_ASSOC);
if (!$row || !password_verify(post('pin'), $row['pin_hash'])) {
    $retry['avatar'] = $choice;
    $_SESSION['login_error'] = $retry + ['message' => 'Nama pengguna atau PIN belum cocok. Yuk, coba lagi.'];
    go();
}

signin('anak', (int)$row['id_anak'], $row['nama_pengguna'], $choice);
