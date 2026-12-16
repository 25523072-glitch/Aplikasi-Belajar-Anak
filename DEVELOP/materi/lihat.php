<?php
require __DIR__ . '/../config/bootstrap.php';
guard('anak');
$m = sql('SELECT * FROM materi WHERE id_materi=?', [getId()])->fetch();
if (!$m) missing();
begin($m['judul'], 'learn-page');
$lines = explode("\n", str_replace("\r", '', $m['isi']));
?>
<p><a href="<?= e(url('materi/')) ?>">Kembali ke materi</a></p>
<section class="hero section-banner">
    <div>
        <h1><?= e($m['judul']) ?></h1>
        <p><?= e(array_shift($lines)) ?></p>
    </div><span class="section-art" aria-hidden="true"><?= e($m['gambar']) ?></span>
</section>
<div class="examples">
    <?php foreach ($lines as $line): if (trim($line) === '') continue; ?>
        <div class="example"><span><?= e($line) ?></span><button type="button" class="speech quiet" hidden data-say="<?= e($line) ?>">🔊 Dengarkan</button></div>
    <?php endforeach; ?>
</div>
<p id="audio-status" role="status"></p>
<form method="post" data-activity action="<?= e(url('kuis/soal.php?id=' . $m['id_materi'])) ?>"><?php token(); ?><button>Mulai Kuis</button>
    <p class="game-error" data-activity-error role="status"></p>
</form>
<?php endPage(); ?>