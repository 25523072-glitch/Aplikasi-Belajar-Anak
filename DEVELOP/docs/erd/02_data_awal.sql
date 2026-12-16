USE belajar_anak;

SET
    NAMES utf8mb4;

START TRANSACTION;

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        1,
        'Huruf A sampai Z',
        'membaca',
        'Kenali huruf kapital, huruf kecil, dan bunyi awal kata.\nUcapkan pelan: apel dimulai dengan bunyi /a/.\nBola dimulai dengan bunyi /b/. Rapatkan bibir, lalu buka seperti saat mulai mengucap bola.\nSapi dimulai dengan bunyi /s/. Coba desiskan sss sebelum mengucap sapi.\nA a — 🍎 Apel\nB b — ⚽ Bola\nC c — 🦎 Cicak\nD d — 🐑 Domba\nE e — 🦅 Elang\nF f — 📷 Foto\nG g — 🐘 Gajah\nH h — 🚁 Helikopter\nI i — 🐟 Ikan\nJ j — 🌽 Jagung\nK k — 🐱 Kucing\nL l — 🪁 Layang-layang\nM m — 🥭 Mangga\nN n — 🍍 Nanas\nO o — 🦧 Orangutan\nP p — 🍌 Pisang\nQ q — 🕌 Quran\nR r — 🦊 Rubah\nS s — 🐮 Sapi\nT t — 🎩 Topi\nU u — 🐍 Ular\nV v — 🎻 Violin\nW w — 🥕 Wortel\nX x — 🎼 Xilofon\nY y — 🪀 Yoyo\nZ z — 🦓 Zebra',
        '🔤',
        1
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (1, 'Huruf awal kata apel?', '🍎', 1);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (1, 'A', 1),
    (1, 'B', 0),
    (1, 'C', 0),
    (1, 'D', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (2, 'Huruf kecil dari B?', '⚽', 1);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (2, 'b', 1),
    (2, 'p', 0),
    (2, 'd', 0),
    (2, 'a', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (3, 'G untuk apa?', 'G', 1);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (3, 'Gajah', 1),
    (3, 'Ikan', 0),
    (3, 'Bola', 0),
    (3, 'Apel', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (4, 'Huruf awal kata ikan?', '🐟', 1);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (4, 'I', 1),
    (4, 'E', 0),
    (4, 'U', 0),
    (4, 'A', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (5, 'Huruf kapital dari z?', '🦓', 1);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (5, 'Z', 1),
    (5, 'B', 0),
    (5, 'S', 0),
    (5, 'T', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        2,
        'Suku Kata',
        'membaca',
        'Gabungkan dua bunyi menjadi satu suku kata.\nB + A = BA\nB + I = BI\nB + U = BU\nM + A = MA\nS + U = SU',
        '🧩',
        2
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (6, 'B dan A dibaca apa?', NULL, 2);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (6, 'BA', 1),
    (6, 'BI', 0),
    (6, 'BU', 0),
    (6, 'BO', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (7, 'B dan I dibaca apa?', NULL, 2);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (7, 'BI', 1),
    (7, 'BA', 0),
    (7, 'BU', 0),
    (7, 'BO', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (8, 'B dan U dibaca apa?', NULL, 2);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (8, 'BU', 1),
    (8, 'BA', 0),
    (8, 'BI', 0),
    (8, 'BO', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (9, 'M dan A dibaca apa?', NULL, 2);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (9, 'MA', 1),
    (9, 'MI', 0),
    (9, 'MU', 0),
    (9, 'MO', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (10, 'S dan U dibaca apa?', NULL, 2);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (10, 'SU', 1),
    (10, 'SA', 0),
    (10, 'SI', 0),
    (10, 'SO', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        3,
        'Kata Sederhana dan Artinya',
        'membaca',
        'Baca kata pelan-pelan, lalu lihat artinya.\nI–BU · Ibu\nSA–PI · 🐮 Sapi adalah hewan.\nBU–KU · 📘 Buku dipakai untuk membaca.\nBO–LA · ⚽ Bola bisa menggelinding.\nA–PEL · 🍎 Apel termasuk buah.',
        '📚',
        3
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (11, 'Apel termasuk jenis apa?', '🍎', 3);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (11, 'Buah', 1),
    (11, 'Hewan', 0),
    (11, 'Kendaraan', 0),
    (11, 'Mainan', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        12,
        'Benda apa yang dipakai untuk membaca?',
        NULL,
        3
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (12, 'Buku', 1),
    (12, 'Bola', 0),
    (12, 'Topi', 0),
    (12, 'Sepatu', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (13, 'Hewan yang berbunyi moo?', '🐮', 3);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (13, 'Sapi', 1),
    (13, 'Kucing', 0),
    (13, 'Ikan', 0),
    (13, 'Ayam', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (14, 'Apa nama mainan ini?', '⚽', 3);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (14, 'Bola', 1),
    (14, 'Buku', 0),
    (14, 'Piring', 0),
    (14, 'Meja', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (15, 'I–BU membentuk kata apa?', NULL, 3);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (15, 'Ibu', 1),
    (15, 'Bui', 0),
    (15, 'Ibi', 0),
    (15, 'Ubi', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        4,
        'Bunyi Kata dan Sajak',
        'membaca',
        'Dengar bagian awal dan akhir kata, lalu baca sajak bersama.\nBUku dan BUlan dimulai dengan bunyi BU.\nBAju dan BAtu dimulai dengan bunyi BA.\nTarIK dan naIK berakhir dengan bunyi IK.\n🐦 Burung kecil terbang tinggi,\n🌤️ Hinggap di dahan pada pagi hari.',
        '🎵',
        4
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        16,
        'Mana yang bunyi awalnya sama dengan buku?',
        '📘',
        4
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (16, 'Bulan', 1),
    (16, 'Ikan', 0),
    (16, 'Apel', 0),
    (16, 'Roti', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        17,
        'Mana yang bunyi awalnya sama dengan baju?',
        '👕',
        4
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (17, 'Batu', 1),
    (17, 'Bola', 0),
    (17, 'Lima', 0),
    (17, 'Sapi', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        18,
        'Mana yang berakhir dengan bunyi IK seperti tarik?',
        NULL,
        4
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (18, 'Naik', 1),
    (18, 'Baca', 0),
    (18, 'Bola', 0),
    (18, 'Buku', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (19, 'Bunyi awal kata bulan?', '🌙', 4);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (19, 'BU', 1),
    (19, 'BA', 0),
    (19, 'BI', 0),
    (19, 'BO', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        20,
        'Di sajak tadi, siapa yang terbang tinggi?',
        NULL,
        4
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (20, 'Burung', 1),
    (20, 'Sapi', 0),
    (20, 'Ikan', 0),
    (20, 'Kucing', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        5,
        'Angka 1 sampai 10',
        'berhitung',
        'Siapkan beberapa benda, lalu cocokkan jumlahnya dengan angka.\n1 = 🌼\n2 = 🌼 🌼\n3 = 🌼 🌼 🌼\n4 = 🌼 🌼 🌼 🌼\n5 = 🌼 🌼 🌼 🌼 🌼\n6 = 🌼 🌼 🌼 🌼 🌼 🌼\n7 = 🌼 🌼 🌼 🌼 🌼 🌼 🌼\n8 = 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼\n9 = 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼\n10 = 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼 🌼',
        '🔢',
        5
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (21, 'Angka sesudah 2?', NULL, 5);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (21, '3', 1),
    (21, '1', 0),
    (21, '4', 0),
    (21, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (22, 'Angka sebelum 6?', NULL, 5);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (22, '5', 1),
    (22, '4', 0),
    (22, '7', 0),
    (22, '8', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (23, 'Mana angka tujuh?', NULL, 5);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (23, '7', 1),
    (23, '1', 0),
    (23, '6', 0),
    (23, '9', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (24, 'Mana angka sepuluh?', NULL, 5);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (24, '10', 1),
    (24, '1', 0),
    (24, '0', 0),
    (24, '8', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (25, 'Ada berapa bunga?', '🌼 🌼 🌼 🌼', 5);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (25, '4', 1),
    (25, '2', 0),
    (25, '3', 0),
    (25, '5', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        6,
        'Menghitung Benda',
        'berhitung',
        'Sentuh setiap benda sambil menyebut satu angka.\nTaruh 3 benda di depanmu, sentuh satu per satu: satu, dua, tiga.\n🍎 🍎 🍎 → 3 apel\n🌼 🌼 🌼 🌼 → 4 bunga\n🍓 🍓 🍓 🍓 🍓 → 5 stroberi',
        '🍓',
        6
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (26, 'Ada berapa apel?', '🍎 🍎 🍎', 6);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (26, '3', 1),
    (26, '2', 0),
    (26, '4', 0),
    (26, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (27, 'Ada berapa bunga?', '🌼 🌼 🌼 🌼', 6);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (27, '4', 1),
    (27, '2', 0),
    (27, '3', 0),
    (27, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (28, 'Ada berapa stroberi?', '🍓 🍓 🍓 🍓 🍓', 6);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (28, '5', 1),
    (28, '3', 0),
    (28, '4', 0),
    (28, '6', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (29, 'Ada berapa pisang?', '🍌 🍌', 6);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (29, '2', 1),
    (29, '1', 0),
    (29, '3', 0),
    (29, '4', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (
        30,
        'Ada berapa buah pir?',
        '🍐 🍐 🍐 🍐 🍐 🍐',
        6
    );

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (30, '6', 1),
    (30, '4', 0),
    (30, '5', 0),
    (30, '7', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        7,
        'Penjumlahan',
        'berhitung',
        'Satukan dua kelompok benda, lalu hitung semuanya.\nCoba gabungkan dua balok dengan tiga balok.\n🍎 🍎 + 🍎 🍎 🍎 → 5 apel\n2 + 3 = 5\n🌼 + 🌼 🌼 → 3 bunga\n1 + 2 = 3',
        '➕',
        7
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (31, 'Berapa 2 + 3?', '🍎 🍎 + 🍎 🍎 🍎', 7);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (31, '5', 1),
    (31, '3', 0),
    (31, '4', 0),
    (31, '6', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (32, 'Berapa 1 + 2?', '🌼 + 🌼 🌼', 7);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (32, '3', 1),
    (32, '1', 0),
    (32, '2', 0),
    (32, '4', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (33, 'Berapa 2 + 2?', NULL, 7);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (33, '4', 1),
    (33, '2', 0),
    (33, '3', 0),
    (33, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (34, 'Berapa 3 + 1?', NULL, 7);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (34, '4', 1),
    (34, '1', 0),
    (34, '3', 0),
    (34, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (35, 'Berapa 4 + 2?', NULL, 7);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (35, '6', 1),
    (35, '4', 0),
    (35, '5', 0),
    (35, '7', 0);

INSERT INTO
    materi (id_materi, judul, kategori, isi, gambar, urutan)
VALUES
    (
        8,
        'Pengurangan',
        'berhitung',
        'Ambil beberapa benda dari kelompok, lalu hitung sisanya.\nSusun lima benda. Ambil dua, lalu sentuh benda yang tersisa.\n🍎 🍎 🍎 🍎 🍎 ambil 🍎 🍎 → 🍎 🍎 🍎\n5 − 2 = 3\n🌼 🌼 🌼 🌼 ambil 🌼 → 🌼 🌼 🌼\n4 − 1 = 3',
        '➖',
        8
    );

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (36, 'Berapa 5 − 2?', '🍎 🍎 🍎 🍎 🍎 − 🍎 🍎', 8);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (36, '3', 1),
    (36, '2', 0),
    (36, '4', 0),
    (36, '5', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (37, 'Berapa 4 − 1?', '🌼 🌼 🌼 🌼 − 🌼', 8);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (37, '3', 1),
    (37, '1', 0),
    (37, '2', 0),
    (37, '4', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (38, 'Berapa 3 − 2?', NULL, 8);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (38, '1', 1),
    (38, '2', 0),
    (38, '3', 0),
    (38, '4', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (39, 'Berapa 6 − 3?', NULL, 8);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (39, '3', 1),
    (39, '1', 0),
    (39, '2', 0),
    (39, '4', 0);

INSERT INTO
    soal (id_soal, pertanyaan, gambar, id_materi)
VALUES
    (40, 'Berapa 5 − 5?', NULL, 8);

INSERT INTO
    pilihan_jawaban (id_soal, teks_pilihan, benar)
VALUES
    (40, '0', 1),
    (40, '1', 0),
    (40, '5', 0),
    (40, '10', 0);

INSERT INTO
    game (id_game, nama_game, deskripsi)
VALUES
    (
        1,
        'Mencocokkan Huruf dan Gambar',
        'Pilih gambar yang bunyi awalnya cocok dengan huruf.'
    ),
    (
        2,
        'Hitung Buah',
        'Hitung buah yang muncul di kebun.'
    ),
    (
        3,
        'Tebak Suku Kata',
        'Pilih suku kata yang cocok dengan huruf atau gambar.'
    );

COMMIT;