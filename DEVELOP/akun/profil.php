<?php
require __DIR__ . '/../config/bootstrap.php';
guard('anak');
begin('Profil', 'profile-page', true);
?>
<section class="panel narrow">
    <div class="icon"><?= avatar($_SESSION['user']['avatar']) ?></div>
    <h1><?= e($_SESSION['user']['name']) ?></h1>
    <a class="button" href="<?= e(url('skor/')) ?>">Lihat skor saya</a>
</section>
<?php endPage(); ?>