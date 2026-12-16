<?php
require __DIR__ . '/../config/bootstrap.php';
require __DIR__ . '/../config/activity.php';
guard('anak');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    checkPost();
    $id = getId();
    if (!sql('SELECT id_materi FROM materi WHERE id_materi=?', [$id])->fetch()) missing();
    $rounds = roundsForMaterial($id);
    if (!$rounds) flash('Kuis sedang disiapkan. Kamu bisa membaca materi dulu.', 'materi/lihat.php?id=' . $id);
    startActivity('kuis', $id, $rounds);
    go('kuis/soal.php');
}
renderRound('kuis', 'Kuis');
