<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/../config/activity.php';
require __DIR__ . '/rounds.php';
guard('anak');
function gameControls(): void
{
?>
    <div class="game-controls">
        <a href="<?= e(url('game/')) ?>" data-activity-link>🪴 Pilih game</a>
        <button type="button" class="quiet" data-activity-mute hidden>🔊 Matikan suara</button>
    </div>
    <p class="game-error" data-activity-error role="status"></p>
<?php
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    checkPost();
    $action = $_GET['aksi'] ?? 'mulai';
    if ($action === 'jawab') {
        submitAnswer('game');
        go('game/?main&umpan=' . count($_SESSION['game']['answers']));
    }
    if ($action === 'selesai') go('game/?hasil&id=' . finishActivity('game'));
    if ($action !== 'mulai') missing();
    $id = (int)post('id');
    $rounds = gameRounds($id);
    if (!$rounds || !sql('SELECT id_game FROM game WHERE id_game=?', [$id])->fetch()) missing();
    startActivity('game', $id, $rounds);
    go('game/?main');
}
if (isset($_GET['main'])) {
    renderRound('game', 'Bermain');
    exit;
}
$icons = [1 => '🍎', 2 => '🍓', 3 => '🔤'];
if (isset($_GET['hasil'])) {
    $g = sql('SELECT p.*,g.nama_game,TIMESTAMPDIFF(SECOND,waktu_mulai,waktu_selesai) detik
        FROM percobaan_game p JOIN game g USING(id_game)
        WHERE id_percobaan_game=? AND id_anak=? AND waktu_selesai IS NOT NULL', [getId(), uid()])->fetch();
    if (!$g) missing();
    begin('Hasil permainan', 'play-page', true);
?>
    <section class="panel result play-result" data-activity>
        <?php gameControls(); ?>
        <div class="star-burst" aria-hidden="true"><?php for ($star = 0; $star < 9; $star++): ?><span>★</span><?php endfor; ?></div>
        <div class="celebration" aria-hidden="true">🌼 🐰 🌼</div>
        <h1>Hore, semua ronde selesai!</h1>
        <p><?= e($g['nama_game']) ?></p>
        <p class="score"><?= (int)$g['skor'] ?>/100</p>
        <p>Durasi <?= e(duration((int)$g['detik'])) ?></p>
        <form method="post" action="<?= e(url('game/')) ?>"><?php token(); ?><input type="hidden" name="id" value="<?= (int)$g['id_game'] ?>"><button>Bermain kembali</button></form>
    </section>
<?php endPage();
    exit;
}
begin('Bermain', 'play-page');
?>
<div class="play-lobby" data-activity>
    <section class="hero section-banner play-intro">
        <div>
            <h1>Taman Bermain</h1>
            <p>Pilih satu permainan dan bermain bersama Nara!</p>
        </div>
        <span class="section-art" aria-hidden="true">🐰</span>
    </section>
    <div class="game-controls"><button type="button" class="quiet" data-activity-mute hidden>🔊 Matikan suara</button></div>
    <p class="game-error" data-activity-error role="status"></p>
    <div class="cards play-cards">
        <?php foreach (sql('SELECT * FROM game ORDER BY id_game') as $g): ?>
            <article class="tile"><span class="icon" aria-hidden="true"><?= $icons[$g['id_game']] ?? '🎲' ?></span>
                <h2><?= e($g['nama_game']) ?></h2>
                <p><?= e($g['deskripsi']) ?></p>
                <form method="post"><?php token(); ?><input type="hidden" name="id" value="<?= (int)$g['id_game'] ?>"><button aria-label="Mainkan <?= e($g['nama_game']) ?>">Ayo main</button></form>
            </article>
        <?php endforeach; ?>
    </div>
</div>
<?php endPage(); ?>