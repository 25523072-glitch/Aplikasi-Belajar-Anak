<?php
require __DIR__ . '/../config/bootstrap.php';
guard('anak');
$rows = sql('SELECT a.nama_pengguna,a.avatar,MAX(p.skor) skor FROM anak a
    JOIN percobaan_kuis p USING(id_anak) WHERE p.waktu_selesai IS NOT NULL
    GROUP BY a.id_anak,a.nama_pengguna,a.avatar ORDER BY skor DESC,a.nama_pengguna LIMIT 50')->fetchAll();
begin('Papan peringkat', 'scores-page', true);
?>
<section class="panel leaderboard-panel">
    <h1>🏆 Papan peringkat</h1>
    <p>Setiap peserta tampil sekali dengan skor kuis terbaik dari Desa Kata atau Hutan Hitungan.</p>
    <?php if (!$rows): ?><p>Belum ada kuis yang selesai.</p><?php else: ?>
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Peringkat</th>
                        <th>Nama pengguna</th>
                        <th>Skor</th>
                    </tr>
                </thead>
                <tbody>
                    <?php $last = null;
                                                            $rank = 0;
                                                            foreach ($rows as $i => $r):
                                                                if ($last !== $r['skor']) $rank = $i + 1;
                                                                $last = $r['skor']; ?><tr>
                            <td><?= $rank ?></td>
                            <td><?= avatar($r['avatar'] ?? '') ?> <?= e($r['nama_pengguna']) ?></td>
                            <td><?= (int)$r['skor'] ?></td>
                        </tr>
                    <?php endforeach; ?></tbody>
            </table>
        </div><?php endif; ?>
</section>
<?php endPage(); ?>