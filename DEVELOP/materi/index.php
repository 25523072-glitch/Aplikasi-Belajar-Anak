<?php
require __DIR__ . '/../config/bootstrap.php';
guard('anak');
$category = $_GET['kategori'] ?? '';
$labels = ['membaca' => 'Desa Kata', 'berhitung' => 'Hutan Hitungan'];
$title = is_string($category) ? ($labels[$category] ?? 'Semua materi') : 'Semua materi';
$materials = $title === 'Semua materi'
    ? sql('SELECT * FROM materi ORDER BY urutan,id_materi')->fetchAll()
    : sql('SELECT * FROM materi WHERE kategori=? ORDER BY urutan,id_materi', [$category])->fetchAll();
begin('Belajar', 'learn-page');
?>
<section class="hero section-banner">
    <div>
        <h1><?= e($title === 'Semua materi' ? 'Belajar di Taman' : $title) ?></h1>
        <p><?= $title === 'Hutan Hitungan' ? 'Kenali angka dan hitung benda di taman.' : ($title === 'Desa Kata' ? 'Kenali huruf, lalu baca kata bersama Nara.' : 'Pilih materi untuk mulai membaca atau berhitung.') ?></p>
    </div>
    <span class="section-art" aria-hidden="true"><?= $title === 'Hutan Hitungan' ? '🔢' : '📚' ?></span>
</section>
<nav class="filters subject-filters" aria-label="Kategori materi">
    <a href="<?= e(url('materi/')) ?>" <?= $title === 'Semua materi' ? 'aria-current="page"' : '' ?>>Semua materi</a>
    <a href="?kategori=membaca" <?= $category === 'membaca' ? 'aria-current="page"' : '' ?>>📖 Desa Kata</a>
    <a href="?kategori=berhitung" <?= $category === 'berhitung' ? 'aria-current="page"' : '' ?>>🍎 Hutan Hitungan</a>
</nav>
<div class="cards material-cards">
    <?php foreach ($materials as $m): ?>
        <article class="tile"><span class="icon card-art" aria-hidden="true"><?= e($m['gambar']) ?></span>
            <h2><?= e($m['judul']) ?></h2>
            <p><?= e(explode("\n", $m['isi'])[0]) ?></p>
            <a class="button" href="lihat.php?id=<?= (int)$m['id_materi'] ?>">Mulai Belajar</a>
        </article>
    <?php endforeach; ?>
</div>
<?php if (!$materials): ?><p>Materi belum tersedia.</p><?php endif;
                                                    endPage(); ?>