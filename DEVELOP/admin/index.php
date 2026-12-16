<?php
require __DIR__ . '/../config/bootstrap.php';
guard('admin');
require __DIR__ . '/actions.php';
$id = getId();
$m = $id ? sql('SELECT * FROM materi WHERE id_materi=?', [$id])->fetch() : null;
if ($id && !$m) missing();
$qid = (int)filter_input(INPUT_GET, 'soal', FILTER_VALIDATE_INT);
$q = $qid ? sql('SELECT * FROM soal WHERE id_soal=? AND id_materi=?', [$qid, $id])->fetch() : null;
if ($qid && !$q) missing();
$options = $q ? sql('SELECT teks_pilihan,benar FROM pilihan_jawaban WHERE id_soal=? ORDER BY id_pilihan', [$qid])->fetchAll() : [];
$materials = sql('SELECT m.id_materi,m.judul,m.kategori,COUNT(s.id_soal) jumlah FROM materi m
    LEFT JOIN soal s USING(id_materi) GROUP BY m.id_materi,m.judul,m.kategori,m.urutan ORDER BY m.urutan,m.id_materi')->fetchAll();
begin('Admin');
?>
<h1>Kelola TamanKata</h1>
<div class="admin-layout">
    <section class="panel">
        <h2>Materi</h2>
        <?php foreach ($materials as $row): ?>
            <p><a href="?id=<?= (int)$row['id_materi'] ?>"><?= e($row['judul']) ?></a>
                · <?= (int)$row['jumlah'] ?> soal <?= (int)$row['jumlah'] === 0 ? '· Belum memiliki soal' : '' ?></p>
        <?php endforeach; ?>
        <p><a href="<?= e(url('admin/')) ?>">Tambah materi</a></p>
    </section>
    <section class="panel">
        <h2><?= $m ? 'Edit materi' : 'Tambah materi' ?></h2>
        <form method="post" class="stack"><?php token(); ?>
            <input type="hidden" name="op" value="materi"><input type="hidden" name="id" value="<?= $id ?>">
            <label>Judul<input name="judul" required maxlength="100" value="<?= e($m['judul'] ?? '') ?>"></label>
            <label>Kategori<select name="kategori">
                    <?php foreach (['membaca', 'berhitung'] as $category): ?><option <?= ($m['kategori'] ?? '') === $category ? 'selected' : '' ?>><?= $category ?></option><?php endforeach; ?>
                </select></label>
            <label>Isi (tulis contoh pada baris baru)<textarea name="isi" rows="5" required maxlength="14000"><?= e($m['isi'] ?? '') ?></textarea></label>
            <label>Ilustrasi emoji<input name="gambar" maxlength="100" value="<?= e($m['gambar'] ?? '') ?>"></label>
            <label>Urutan<input name="urutan" type="number" required min="1" max="9999" value="<?= (int)($m['urutan'] ?? 1) ?>"></label>
            <button>Simpan materi</button>
        </form>
        <?php if ($m): ?><form method="post" data-confirm="Hapus materi ini beserta soal dan pilihannya?"><?php token(); ?>
                <input type="hidden" name="op" value="hapus_materi"><input type="hidden" name="id" value="<?= $id ?>">
                <p><button class="quiet">Hapus materi</button></p>
            </form><?php endif; ?>
    </section>
    <?php if ($m): ?>
        <section class="panel">
            <h2>Soal <?= e($m['judul']) ?></h2>
            <?php foreach (sql('SELECT id_soal,pertanyaan FROM soal WHERE id_materi=? ORDER BY id_soal', [$id]) as $row): ?>
                <p><a href="?id=<?= $id ?>&amp;soal=<?= (int)$row['id_soal'] ?>"><?= e($row['pertanyaan']) ?></a></p>
            <?php endforeach; ?>
            <a href="?id=<?= $id ?>">Tambah soal</a>
        </section>
        <section class="panel">
            <h2><?= $q ? 'Edit soal' : 'Tambah soal' ?></h2>
            <form method="post" class="stack"><?php token(); ?>
                <input type="hidden" name="op" value="soal"><input type="hidden" name="id" value="<?= $id ?>"><input type="hidden" name="qid" value="<?= $qid ?>">
                <label>Pertanyaan<input name="pertanyaan" maxlength="255" required value="<?= e($q['pertanyaan'] ?? '') ?>"></label>
                <label>Ilustrasi emoji<input name="gambar" maxlength="100" value="<?= e($q['gambar'] ?? '') ?>"></label>
                <?php for ($i = 0; $i < 4; $i++): ?>
                    <label>Pilihan <?= $i + 1 ?><input name="pilihan<?= $i ?>" maxlength="100" required value="<?= e($options[$i]['teks_pilihan'] ?? '') ?>"></label>
                    <label><input type="radio" name="benar" value="<?= $i ?>" required <?= !empty($options[$i]['benar']) ? 'checked' : '' ?>> Pilihan <?= $i + 1 ?> benar</label>
                <?php endfor; ?>
                <button>Simpan soal dan pilihan</button>
            </form>
            <?php if ($q): ?><form method="post" data-confirm="Hapus soal dan keempat pilihannya?"><?php token(); ?>
                    <input type="hidden" name="op" value="hapus_soal"><input type="hidden" name="id" value="<?= $id ?>"><input type="hidden" name="qid" value="<?= $qid ?>">
                    <p><button class="quiet">Hapus soal</button></p>
                </form><?php endif; ?>
        </section>
    <?php endif; ?>
</div>
<h2>Durasi kuis selesai</h2>
<div class="table-wrap">
    <table>
        <thead>
            <tr>
                <th>Anak</th>
                <th>Menit</th>
            </tr>
        </thead>
        <tbody>
            <?php foreach (
                sql('SELECT a.nama_pengguna,COALESCE(SUM(TIMESTAMPDIFF(SECOND,p.waktu_mulai,p.waktu_selesai)),0) detik
    FROM anak a LEFT JOIN percobaan_kuis p ON p.id_anak=a.id_anak AND p.waktu_selesai IS NOT NULL
    GROUP BY a.id_anak,a.nama_pengguna ORDER BY a.nama_pengguna') as $row
            ): ?>
                <tr>
                    <td><?= e($row['nama_pengguna']) ?></td>
                    <td><?= round((int)$row['detik'] / 60, 2) ?></td>
                </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</div>
<?php endPage(); ?>