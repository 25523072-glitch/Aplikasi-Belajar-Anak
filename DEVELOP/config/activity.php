<?php
// Sesi PHP menyimpan progres dan kunci jawaban. MySQL menyimpan hasil akhir.
function startActivity(string $kind, int $topic, array $rounds): void
{
    $query = $kind === 'kuis'
        ? 'INSERT INTO percobaan_kuis (id_anak,id_materi) VALUES (?,?)'
        : 'INSERT INTO percobaan_game (id_anak,id_game) VALUES (?,?)';
    foreach ($rounds as &$round) {
        $tokens = [];
        $correct = $round['correct'];
        foreach ($round['options'] as $key => $label) {
            $token = bin2hex(random_bytes(12));
            $tokens[$token] = $label;
            if ((string)$key === (string)$correct) $round['correct'] = $token;
        }
        $round['options'] = $tokens;
    }
    unset($round);
    sql($query, [uid(), $topic]);
    $_SESSION[$kind] = [
        'id' => (int)db()->lastInsertId(),
        'topic' => $topic,
        'rounds' => $rounds,
        'answers' => [],
        'start' => time(),
    ];
}
function activity(string $kind): array
{
    if (!isset($_SESSION[$kind])) go($kind === 'kuis' ? 'materi/' : 'game/');
    return $_SESSION[$kind];
}
function submitAnswer(string $kind): void
{
    $a = activity($kind);
    $index = count($a['answers']);
    $round = $a['rounds'][$index] ?? null;
    $choice = post('choice');
    if (
        !$round || post('attempt') !== (string)$a['id'] || post('round') !== (string)$index ||
        !array_key_exists($choice, $round['options'])
    ) {
        http_response_code(409);
        exit('Jawaban sudah tercatat atau halaman sudah berubah. Buka kembali aktivitas.');
    }
    $a['answers'][] = (string)$round['correct'] === $choice;
    if ($kind === 'kuis' && count($a['answers']) === count($a['rounds'])) {
        storeActivityResult($kind, $a);
    }
    $_SESSION[$kind]['answers'] = $a['answers'];
}
function points(array $a): int
{
    return (int)round(100 * count(array_filter($a['answers'])) / count($a['rounds']));
}
function storeActivityResult(string $kind, array $a): void
{
    $query = $kind === 'kuis'
        ? 'UPDATE percobaan_kuis SET waktu_selesai=NOW(),skor=? WHERE id_percobaan=? AND id_anak=? AND waktu_selesai IS NULL'
        : 'UPDATE percobaan_game SET waktu_selesai=NOW(),skor=? WHERE id_percobaan_game=? AND id_anak=? AND waktu_selesai IS NULL';
    sql($query, [points($a), $a['id'], uid()]);
}
function finishActivity(string $kind): int
{
    $a = activity($kind);
    if (post('attempt') !== (string)$a['id'] || count($a['rounds']) !== count($a['answers'])) {
        http_response_code(409);
        exit('Selesaikan semua soal lebih dahulu.');
    }
    storeActivityResult($kind, $a);
    if ($kind === 'kuis') {
        $_SESSION['last_quiz'] = ['id' => $a['id'], 'correct' => count(array_filter($a['answers'])), 'total' => count($a['rounds'])];
    }
    unset($_SESSION[$kind]);
    return $a['id'];
}
function roundsForMaterial(int $id): array
{
    $rows = sql('SELECT s.id_soal,s.pertanyaan,s.gambar,p.id_pilihan,p.teks_pilihan,p.benar
        FROM soal s LEFT JOIN pilihan_jawaban p ON p.id_soal=s.id_soal WHERE s.id_materi=?
        ORDER BY s.id_soal,p.id_pilihan', [$id])->fetchAll();
    $rounds = [];
    foreach ($rows as $r) {
        $key = $r['id_soal'];
        $rounds[$key] ??= ['question' => $r['pertanyaan'], 'image' => $r['gambar'], 'options' => [], 'correct' => null];
        if ($r['id_pilihan'] !== null) $rounds[$key]['options'][$r['id_pilihan']] = $r['teks_pilihan'];
        if ($r['benar']) {
            if ($rounds[$key]['correct'] !== null) return [];
            $rounds[$key]['correct'] = $r['id_pilihan'];
        }
    }
    if (count($rounds) < 5 || count($rounds) > 10) return [];
    foreach ($rounds as &$r) {
        if (count($r['options']) !== 4 || $r['correct'] === null) return [];
        $keys = array_keys($r['options']);
        shuffle($keys);
        $r['options'] = array_replace(array_fill_keys($keys, ''), $r['options']);
    }
    unset($r);
    return array_values($rounds);
}
function renderRound(string $kind, string $title): void
{
    $a = activity($kind);
    $isGame = $kind === 'game';
    $answered = count($a['answers']);
    $total = count($a['rounds']);
    $feedback = isset($_GET['umpan']) && (int)$_GET['umpan'] === $answered && $answered > 0;
    $index = $feedback ? $answered - 1 : min($answered, $total - 1);
    $round = $a['rounds'][$index];
    $path = $kind === 'kuis' ? 'kuis/soal.php' : 'game/?main';
    $answer = $kind === 'kuis' ? 'kuis/jawab.php' : 'game/?aksi=jawab';
    $finish = $kind === 'kuis' ? 'kuis/selesai.php' : 'game/?aksi=selesai';
    begin($title, $isGame ? 'play-page' : 'learn-page', true);
?>
    <section class="panel activity<?= $isGame ? ' play-round' : '' ?>" data-activity>
        <?php if ($isGame): gameControls(); ?>
            <div class="play-prompt">
                <p class="round-count">Ronde <?= $index + 1 ?> dari <?= $total ?></p>
                <div class="garden-progress" role="img" aria-label="<?= $answered ?> dari <?= $total ?> ronde selesai">
                    <?php for ($i = 0; $i < $total; $i++): ?>
                        <span class="<?= $i === $index && !$feedback ? 'current' : '' ?>" aria-hidden="true"><?= $i < $answered ? '🌼' : '🌱' ?></span>
                    <?php endfor; ?>
                </div>
            <?php else: ?>
                <div class="game-controls"><button type="button" class="quiet" data-activity-mute hidden>🔊 Matikan suara</button></div>
                <p class="game-error" data-activity-error role="status"></p>
                <div class="activity-meta"><span>Soal <?= $index + 1 ?> dari <?= $total ?></span>
                    <span>⏱ <time data-elapsed="<?= max(0, time() - $a['start']) ?>">0:00</time></span>
                    <span>⭐ Skor sementara <?= points($a) ?></span>
                </div>
                <progress max="<?= $total ?>" value="<?= $answered ?>" aria-label="Progres soal"></progress>
            <?php endif; ?>
            <h1><?= e($round['question']) ?></h1>
            <?php if ($isGame && !$feedback && $answered < $total): ?>
                <button type="button" class="quiet listen" data-say="<?= e($round['question']) ?>" hidden>🔊 Dengarkan soal</button>
                <p id="audio-status" class="audio-status" role="status"></p>
            <?php endif; ?>
            <?php if ($round['image']): ?><div class="question-art"><?= e($round['image']) ?></div><?php endif; ?>
            <?php if ($isGame): ?>
            </div>
            <div class="play-interaction"><?php endif; ?>
            <?php if ($feedback): ?>
                <p class="notice<?= $a['answers'][$index] ? ' correct-feedback' : '' ?>" role="status">
                    <?php if ($isGame): ?><span aria-hidden="true"><?= $a['answers'][$index] ? '🌟' : '💡' ?></span><?php endif; ?>
                    <?= e($a['answers'][$index] ? 'Hebat! Jawabanmu benar!' : 'Tetap semangat! Jawabannya ' . $round['options'][$round['correct']] . '.') ?>
                </p>
            <?php endif; ?>
            <?php if ($answered === $total): ?>
                <?php if (!$isGame): ?><p class="quiz-saved" role="status">Skor sudah tersimpan di Skor Saya. Papan peringkat memakai skor kuis terbaikmu.</p><?php endif; ?>
                <form method="post" action="<?= e(url($finish)) ?>"><?php token(); ?><input type="hidden" name="attempt" value="<?= $a['id'] ?>"><button>Lihat hasil</button></form>
            <?php elseif ($feedback): ?>
                <a class="button" href="<?= e(url($path)) ?>" data-activity-link><?= $isGame ? 'Ronde berikutnya' : 'Soal berikutnya' ?></a>
            <?php else: ?>
                <form method="post" class="answers" action="<?= e(url($answer)) ?>">
                    <?php token(); ?><input type="hidden" name="attempt" value="<?= $a['id'] ?>"><input type="hidden" name="round" value="<?= $index ?>">
                    <?php foreach ($round['options'] as $key => $label):
                        $parts = $isGame && $a['topic'] === 1 ? explode(' ', $label, 2) : [];
                    ?>
                        <button name="choice" value="<?= e($key) ?>"><?php if (count($parts) === 2): ?><span class="answer-art" aria-hidden="true"><?= e($parts[0]) ?></span> <span><?= e($parts[1]) ?></span><?php else: ?><?= e($label) ?><?php endif; ?></button>
                    <?php endforeach; ?>
                </form>
            <?php endif; ?>
            <?php if ($isGame): ?>
            </div><?php endif; ?>
    </section>
<?php endPage();
}
