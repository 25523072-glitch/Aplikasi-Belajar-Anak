<?php
$words = ['🍎 Apel', '⚽ Bola', '📖 Buku', '🐄 Sapi', '🐟 Ikan', '🐱 Kucing', '🐘 Gajah', '🐥 Ayam', '🐸 Katak', '🦆 Bebek'];
$lessons = [
    ['Kenalan dengan huruf', '🔤', range('A', 'Z')],
    ['Dengar bunyi huruf', '👂', array_map(fn($w) => explode(' ', $w)[1][0] . ' · ' . $w, $words)],
    ['Ayo mengeja', '📖', ['I · bu · Ibu', 'Sa · pi · Sapi', 'Bu · ku · Buku', 'Bo · la · Bola', 'A · pel · Apel']],
    ['Sajak kebun', '🌙', ['Bulan datang malam ini. Bintang kecil menemani.', 'Di kebun ada kelinci. Lompat tinggi ke sana kemari.']],
    ['Bunyi yang sama', '🎵', ['Buku · Bulan', 'Kaki · Kaca', 'Sapi · Topi', 'Bola · Pola']],
    ['Kenali arti kata', '🍎', ['Apel adalah buah', 'Kucing adalah hewan', 'Bola untuk bermain', 'Buku untuk dibaca']],
    ['Kenalan dengan angka', '🔢', range(0, 10)],
    ['Menghitung benda', '🍓', array_map(fn($n) => "$n " . str_repeat('🍓', $n), range(1, 10))],
    ['Bandingkan jumlah', '⚖️', ['1 lebih sedikit dari 2', '3 lebih banyak dari 1', '2 sama banyak dengan 2']],
    ['Penjumlahan', '🧮', ['1 + 1 = 2', '2 + 1 = 3', '2 + 3 = 5']],
    ['Pengurangan', '🍏', ['3 − 1 = 2', '4 − 2 = 2', '5 − 3 = 2']],
    ['Pola daun', '🍃', ['🍃 🌸 🍃 🌸', '🌱 🌱 🍂 🌱 🌱 🍂', '🍁 🍂 🌿 🍁 🍂 🌿']]
];
$bank = [];
foreach ($words as $i => $w) {
    [$pic, $word] = explode(' ', $w);
    $other = array_values(array_diff(str_split('ABSIKGM'), [$word[0]]));
    shuffle($other);
    $bank[0][] = ["Apa huruf awal kata $word?", $pic, $word[0], ...array_slice($other, 0, 3)];
    $n = $i + 1;
    $bank[1][] = ['Ada berapa benda?', str_repeat($pic, $n), "$n", strval($n + 1), strval($n - 1), strval($n + 2)];
    $a = $i % 4 + 1;
    $b = $i % 3 + 1;
    $sum = $a + $b;
    $bank[4][] = $i % 2 ? ["Ada $sum apel. Pipi makan $b. Berapa sisanya?", "$sum − $b", "$a", "$sum", strval($a - 1), strval($sum + 1)] : ['Berapa jumlahnya?', "$a + $b", "$sum", "$a", strval($sum + 1), strval($a - 1)];
}
foreach (['🍃', '🌸', '🍁', '🌻', '🐝', '🌱'] as $i => $a) {
    $b = $i % 2 ? '🍄' : '🍂';
    $bank[3][] = ['Mana yang melanjutkan pola?', "$a $b $a …", $b, $a, '🍎', '🌵'];
}
$bank[2] = [
    ['Mana yang bisa terbang?', '🦋', 'Kupu-kupu', 'Ikan', 'Kucing', 'Sapi'],
    ['Apa warna apel ini?', '🍎', 'Merah', 'Biru', 'Ungu', 'Hitam'],
    ['Mana yang termasuk buah?', '🍊', 'Jeruk', 'Meja', 'Ikan', 'Kuda'],
    ['Mana yang hidup di air?', '🌊', 'Ikan', 'Kelinci', 'Ayam', 'Kucing'],
    ['Apa yang kita baca?', '📚', 'Buku', 'Bola', 'Daun', 'Roti'],
    ['Mana yang berbunyi meong?', '🐾', 'Kucing', 'Bebek', 'Sapi', 'Kuda']
];
$bank[5] = [
    ['Mana yang berawalan bu?', '👂', 'Buku', 'Bola', 'Sapi', 'Kuda'],
    ['Apa teman rima sapi?', '🐄', 'Topi', 'Buku', 'Ayam', 'Bola'],
    ['Lengkapi kata bo …', '⚽', 'la', 'pi', 'ku', 'ta'],
    ['Lengkapi kata i …', '👩', 'bu', 'la', 'ti', 'ki'],
    ['Mana yang berawalan ka?', '👂', 'Katak', 'Buku', 'Kuda', 'Ikan'],
    ['Apa teman rima bola?', '⚽', 'Pola', 'Kuda', 'Topi', 'Batu']
];
$bank[6] = array_merge(...$bank);
