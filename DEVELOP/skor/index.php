<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/data.php';
guard('anak');
$quiz = history(uid(), 'kuis');
$games = history(uid(), 'game');
$best = sql('SELECT id_percobaan FROM percobaan_kuis WHERE id_anak=? AND waktu_selesai IS NOT NULL
    ORDER BY skor DESC,id_percobaan DESC LIMIT 1', [uid()])->fetchColumn();
begin('Skor Saya', 'scores-page');
?>
<section class="hero section-banner">
    <div>
        <h1>Skor Saya</h1>
        <p>Lihat bintang dan petualangan yang sudah kamu selesaikan.</p>
    </div>
    <span class="section-art" aria-hidden="true">🏆</span>
</section>
<dl class="score-summary">
    <div>
        <dt><span aria-hidden="true">⭐</span> Bintang kuis</dt>
        <dd><?= array_sum(array_map('stars', array_column($quiz, 'skor'))) ?></dd>
    </div>
    <div>
        <dt><span aria-hidden="true">📚</span> Kuis selesai</dt>
        <dd><?= count($quiz) ?></dd>
    </div>
    <div>
        <dt><span aria-hidden="true">🎲</span> Game selesai</dt>
        <dd><?= count($games) ?></dd>
    </div>
</dl>
<div class="actions score-actions"><a class="button" href="leaderboard.php">🏆 Papan peringkat</a>
    <?php if ($best): ?><a class="button quiet" href="sertifikat.php?id=<?= (int)$best ?>">Cetak sertifikat terbaik</a><?php endif; ?></div>
<div class="history-grid">
    <section class="panel history-panel">
        <h2>Riwayat kuis</h2>
        <?php if ($quiz): historyTable($quiz, true);
        else: ?>
            <p>Kuis yang selesai akan muncul di sini.</p>
            <a class="button quiet" href="<?= e(url('materi/')) ?>">Pilih materi</a>
        <?php endif; ?>
    </section>
    <section class="panel history-panel">
        <h2>Riwayat permainan</h2>
        <?php if ($games): historyTable($games, false);
        else: ?>
            <p>Permainan yang selesai akan muncul di sini.</p>
            <a class="button quiet" href="<?= e(url('game/')) ?>">Pilih permainan</a>
        <?php endif; ?>
    </section>
</div>
<?php endPage(); ?>