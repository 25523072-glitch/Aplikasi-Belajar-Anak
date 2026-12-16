<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') return;
checkPost();
$op = post('op');
$id = (int)post('id');
$qid = (int)post('qid');
$path = 'admin/' . ($id ? '?id=' . $id : '');
if ($id && !sql('SELECT id_materi FROM materi WHERE id_materi=?', [$id])->fetch()) missing();
if ($qid && !sql('SELECT id_soal FROM soal WHERE id_soal=? AND id_materi=?', [$qid, $id])->fetch()) missing();
if ($op === 'materi') {
    $title = trim(post('judul'));
    $category = post('kategori');
    $body = trim(post('isi'));
    $image = trim(post('gambar'));
    $order = (int)post('urutan');
    if (
        $title === '' || mb_strlen($title) > 100 || !in_array($category, ['membaca', 'berhitung'], true)
        || $body === '' || strlen($body) > 60000 || mb_strlen($image) > 100 || $order < 1 || $order > 9999
    ) {
        flash('Periksa kembali isian materi.', $path);
    }
    $values = [$title, $category, $body, $image, $order];
    if ($id) {
        sql('UPDATE materi SET judul=?,kategori=?,isi=?,gambar=?,urutan=? WHERE id_materi=?', [...$values, $id]);
    } else {
        sql('INSERT INTO materi (judul,kategori,isi,gambar,urutan) VALUES (?,?,?,?,?)', $values);
        $path = 'admin/?id=' . db()->lastInsertId();
    }
    flash('Materi disimpan.', $path);
}
if ($op === 'hapus_materi' && $id) {
    try {
        sql('DELETE FROM materi WHERE id_materi=?', [$id]);
    } catch (PDOException $e) {
        if ($e->getCode() !== '23000') throw $e;
        flash('Materi masih terkait percobaan kuis sehingga tidak dapat dihapus.', $path);
    }
    flash('Materi dihapus.', 'admin/');
}
if ($op === 'hapus_soal' && $qid) {
    sql('DELETE FROM soal WHERE id_soal=? AND id_materi=?', [$qid, $id]);
    flash('Soal dan pilihannya dihapus.', $path);
}
if ($op === 'soal' && $id) {
    $prompt = trim(post('pertanyaan'));
    $image = trim(post('gambar'));
    $correct = post('benar');
    $options = [];
    for ($i = 0; $i < 4; $i++) $options[] = trim(post('pilihan' . $i));
    $editPath = $path . ($qid ? '&soal=' . $qid : '');
    if (
        $prompt === '' || mb_strlen($prompt) > 255 || mb_strlen($image) > 100
        || !in_array($correct, ['0', '1', '2', '3'], true) || in_array('', $options, true)
        || count(array_unique(array_map('mb_strtolower', $options))) !== 4
        || max(array_map('mb_strlen', $options)) > 100
    ) {
        flash('Isi empat pilihan berbeda dan tandai satu jawaban benar.', $editPath);
    }
    db()->beginTransaction();
    try {
        sql('SELECT id_materi FROM materi WHERE id_materi=? FOR UPDATE', [$id]);
        if ($qid) {
            $row = sql('SELECT id_soal FROM soal WHERE id_soal=? AND id_materi=? FOR UPDATE', [$qid, $id])->fetch();
            if (!$row) {
                db()->rollBack();
                missing();
            }
            sql('UPDATE soal SET pertanyaan=?,gambar=? WHERE id_soal=?', [$prompt, $image, $qid]);
            sql('DELETE FROM pilihan_jawaban WHERE id_soal=?', [$qid]);
        } else {
            if ((int)sql('SELECT COUNT(*) FROM soal WHERE id_materi=?', [$id])->fetchColumn() >= 10) {
                db()->rollBack();
                flash('Satu materi memiliki paling banyak 10 soal.', $path);
            }
            sql('INSERT INTO soal (pertanyaan,gambar,id_materi) VALUES (?,?,?)', [$prompt, $image, $id]);
            $qid = (int)db()->lastInsertId();
        }
        foreach ($options as $i => $option) {
            sql('INSERT INTO pilihan_jawaban (teks_pilihan,benar,id_soal) VALUES (?,?,?)', [$option, (string)$i === $correct ? 1 : 0, $qid]);
        }
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        throw $e;
    }
    flash('Soal dan pilihan disimpan.', $path . '&soal=' . $qid);
}
missing();
