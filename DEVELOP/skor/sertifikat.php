<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/data.php';
guard('anak');
$r = quizResult(getId());
begin('Sertifikat', 'scores-page', true);
?>
<article class="certificate">
    <p class="brand">🌱 TamanKata</p>
    <h1>Sertifikat Apresiasi</h1>
    <p>Diberikan kepada</p>
    <h2><?= e($_SESSION['user']['name']) ?></h2>
    <p>Telah menyelesaikan kuis <strong><?= e($r['judul']) ?></strong> dengan skor <?= (int)$r['skor'] ?>.</p>
    <p>Teruslah belajar, bermain, dan bertumbuh!</p>
    <p><?= e(date('d/m/Y', strtotime($r['waktu_selesai']))) ?></p>
</article>
<div class="actions no-print"><button type="button" data-print>Cetak sertifikat</button><a href="<?= e(url('skor/')) ?>">Kembali ke Skor Saya</a></div>
<?php endPage(); ?>