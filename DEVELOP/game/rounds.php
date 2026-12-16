<?php
function gameRounds(int $id): array
{
    $content = [
        1 => [
            ['Pilih gambar untuk huruf A', 'A', ['🍎 Apel', '⚽ Bola', '🐱 Kucing', '🍇 Anggur'], '🍎 Apel'],
            ['Pilih gambar untuk huruf B', 'B', ['🐟 Ikan', '⚽ Bola', '🌼 Bunga', '🍌 Pisang'], '⚽ Bola'],
            ['Pilih gambar untuk huruf G', 'G', ['🥭 Mangga', '🐘 Gajah', '🐔 Ayam', '🦆 Bebek'], '🐘 Gajah'],
            ['Pilih gambar untuk huruf I', 'I', ['🐟 Ikan', '🍉 Semangka', '🥕 Wortel', '🐼 Panda'], '🐟 Ikan'],
            ['Pilih gambar untuk huruf K', 'K', ['🐸 Kodok', '🍐 Pir', '🦓 Zebra', '🌽 Jagung'], '🐸 Kodok'],
        ],
        2 => [
            ['Ada berapa apel?', '🍎 🍎 🍎', ['2', '3', '4', '5'], '3'],
            ['Ada berapa pisang?', '🍌 🍌', ['1', '2', '3', '4'], '2'],
            ['Ada berapa pir?', '🍐 🍐 🍐 🍐', ['2', '3', '4', '5'], '4'],
            ['Ada berapa jeruk?', '🍊', ['1', '2', '3', '4'], '1'],
            ['Ada berapa stroberi?', '🍓 🍓 🍓 🍓 🍓', ['3', '4', '5', '6'], '5'],
        ],
        3 => [
            ['B dan A dibaca apa?', 'B + A', ['BA', 'BI', 'BU', 'BO'], 'BA'],
            ['M dan I dibaca apa?', 'M + I', ['MA', 'MI', 'MU', 'MO'], 'MI'],
            ['S dan U dibaca apa?', 'S + U', ['SA', 'SI', 'SU', 'SO'], 'SU'],
            ['BOLA dimulai dengan apa?', '⚽', ['BA', 'BO', 'LA', 'LU'], 'BO'],
            ['SAPI dimulai dengan apa?', '🐮', ['PA', 'PI', 'SA', 'SI'], 'SA'],
        ],
    ];
    $rounds = [];
    foreach ($content[$id] ?? [] as [$question, $image, $options, $answer]) {
        shuffle($options);
        $correct = array_search($answer, $options, true);
        $rounds[] = compact('question', 'image', 'options', 'correct');
    }
    return $rounds;
}
