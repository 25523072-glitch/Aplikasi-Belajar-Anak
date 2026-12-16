<?php
require __DIR__ . '/../config/bootstrap.php';
if (role()) go();

$path = 'akun/daftar.php';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    checkPost();
    $name = trim(post('nama'));
    $choice = post('avatar');
    $avatar = isset(AVATARS[$choice]) ? $choice : null;
    $pin = post('pin');
    if ($name === '' || mb_strlen($name) > 50 || !preg_match('/^[0-9]{4,6}$/D', $pin)) {
        flash('Isi nama pengguna dan gunakan PIN 4–6 angka.', $path);
    }

    $pinHash = password_hash($pin, PASSWORD_DEFAULT);
    $db = db();
    $db->beginTransaction();
    try {
        // Pemilik internal menjaga foreign key SDD. Akun ini tidak bisa masuk.
        sql("INSERT INTO pengguna (nama,email,password_hash,peran)
            VALUES ('TamanKata','akun-langsung@tamankata.invalid','!','pendamping')
            ON DUPLICATE KEY UPDATE id_pengguna=LAST_INSERT_ID(id_pengguna)");
        $owner = (int)$db->lastInsertId();
        sql(
            'INSERT INTO anak (nama_pengguna,pin_hash,avatar,id_pengguna) VALUES (?,?,?,?)',
            [$name, $pinHash, $avatar, $owner]
        );
        $id = (int)$db->lastInsertId();
        $db->commit();
    } catch (PDOException $e) {
        $db->rollBack();
        if (($e->errorInfo[1] ?? null) === 1062) {
            flash('Nama pengguna sudah dipakai. Coba nama lain.', $path);
        }
        throw $e;
    }
    signin('anak', $id, $name, $avatar ?? '');
}
begin('Daftar akun', 'account-page', true);
?>
<section class="panel narrow">
    <h1>Daftar akun</h1>
    <p>Buat akun untuk menyimpan skor dan bintangmu.</p>
    <form method="post" class="stack">
        <?php token(); ?>
        <label>Nama pengguna<input name="nama" maxlength="50" autocomplete="username" required></label>
        <?php avatarChoices(); ?>
        <label>PIN<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="new-password" placeholder="4–6 angka" required></label>
        <button>Buat akun</button>
    </form>
    <p><a href="<?= e(url()) ?>">Sudah punya akun? Masuk</a></p>
</section>
<?php endPage(); ?>