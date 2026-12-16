<?php
function quizResult(int $id): array
{
    $r = sql('SELECT p.*,m.judul,TIMESTAMPDIFF(SECOND,waktu_mulai,waktu_selesai) detik
        FROM percobaan_kuis p JOIN materi m USING(id_materi)
        WHERE id_percobaan=? AND id_anak=? AND waktu_selesai IS NOT NULL', [$id, uid()])->fetch();
    if (!$r) missing();
    return $r;
}
function history(int $child, string $kind): array
{
    $query = $kind === 'kuis'
        ? 'SELECT m.judul label,p.skor,p.waktu_mulai,TIMESTAMPDIFF(SECOND,p.waktu_mulai,p.waktu_selesai) detik
           FROM percobaan_kuis p JOIN materi m USING(id_materi)'
        : 'SELECT g.nama_game label,p.skor,p.waktu_mulai,TIMESTAMPDIFF(SECOND,p.waktu_mulai,p.waktu_selesai) detik
           FROM percobaan_game p JOIN game g USING(id_game)';
    return sql($query . ' WHERE p.id_anak=? AND p.waktu_selesai IS NOT NULL ORDER BY p.waktu_mulai DESC', [$child])->fetchAll();
}
function historyTable(array $rows, bool $quiz): void
{
    if (!$rows) {
        echo '<p>Belum ada aktivitas selesai.</p>';
        return;
    }
?>
    <div class="table-wrap">
        <table>
            <thead>
                <tr>
                    <th>Aktivitas</th>
                    <th>Waktu mulai</th>
                    <th>Skor</th>
                    <?php if ($quiz): ?><th>Bintang</th><?php endif; ?><th>Durasi</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($rows as $r): ?><tr>
                        <td><?= e($r['label']) ?></td>
                        <td><?= e($r['waktu_mulai']) ?></td>
                        <td><?= (int)$r['skor'] ?></td><?php if ($quiz): ?><td><?= stars((int)$r['skor']) ?> ⭐</td><?php endif; ?>
                        <td><?= e(duration((int)$r['detik'])) ?></td>
                    </tr><?php endforeach; ?></tbody>
        </table>
    </div>
<?php
}
function quizRank(int $score): int
{
    return 1 + (int)sql('SELECT COUNT(*) FROM (
        SELECT id_anak FROM percobaan_kuis WHERE waktu_selesai IS NOT NULL AND id_anak<>?
        GROUP BY id_anak HAVING MAX(skor)>?
    ) AS unggul', [uid(), $score])->fetchColumn();
}
