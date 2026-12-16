<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/data.php';
guard('anak');
$r = quizResult(getId());
$score = (int)$r['skor'];
$meta = $_SESSION['last_quiz'] ?? [];
$best = (int)sql('SELECT MAX(skor) FROM percobaan_kuis WHERE id_anak=? AND waktu_selesai IS NOT NULL', [uid()])->fetchColumn();
begin('Hasil kuis', 'scores-page', true);
?>
<section class="panel result">
    <div class="icon" aria-label="<?= stars($score) ?> bintang"><?= str_repeat('⭐', stars($score)) ?></div>
    <h1>Kamu sudah belajar dengan baik!</h1>
    <p><?= e($r['judul']) ?></p>
    <p class="score"><?= $score ?>/100</p>
    <?php if (($meta['id'] ?? null) === (int)$r['id_percobaan']): ?>
        <p>Jawaban benar <?= $meta['correct'] ?> dari <?= $meta['total'] ?></p><?php endif; ?>
    <p>Durasi <?= e(duration((int)$r['detik'])) ?> · Skor terbaikmu <?= $best ?></p>
    <p>🏆 Peringkat untuk skor ini <?= quizRank($score) ?><?= $score >= 80 ? ' · Lencana Bintang Taman' : '' ?></p>
    <div class="actions centered">
        <form method="post" data-activity action="<?= e(url('kuis/soal.php?id=' . $r['id_materi'])) ?>"><?php token(); ?><button>Ulangi kuis</button>
            <p class="game-error" data-activity-error role="status"></p>
        </form>
        <a class="button quiet" href="<?= e(url()) ?>">Kembali ke beranda</a>
        <a class="button quiet" href="sertifikat.php?id=<?= (int)$r['id_percobaan'] ?>">Cetak sertifikat</a>
    </div>
</section>
<?php endPage(); ?>