-- =====================================================================
-- 02_data.sql : Data contoh Website Pembelajaran Anak (Kelompok Ayam Sayur)
-- Jalankan SETELAH 01_skema.sql, pada basis data yang masih kosong.
-- Catatan: hash di bawah hanya contoh palsu. Hash asli dibuat PHP (password_hash).
-- Sengaja ada data tanpa pasangan dan kolom boleh-kosong yang benar-benar NULL:
--   pengguna 5 (belum punya anak), anak 6 (belum pernah kuis/game),
--   materi 6 (belum punya soal), game 3 (belum pernah dimainkan),
--   percobaan_kuis 10 dan percobaan_game 8 (belum selesai: waktu_selesai NULL),
--   anak 4 (avatar NULL), materi 6 (gambar NULL).
-- =====================================================================
USE belajar_anak;

INSERT INTO pengguna (id_pengguna, nama, email, password_hash, peran) VALUES
 (1, 'Ibu Rina',          'rina@contoh.id',  '$2y$10$HASH_CONTOH_1', 'pendamping'),
 (2, 'Pak Budi',          'budi@contoh.id',  '$2y$10$HASH_CONTOH_2', 'pendamping'),
 (3, 'Bu Sari (Guru TK)', 'sari@contoh.id',  '$2y$10$HASH_CONTOH_3', 'pendamping'),
 (4, 'Admin Belajar',     'admin@contoh.id', '$2y$10$HASH_CONTOH_4', 'admin'),
 (5, 'Bu Lina',           'lina@contoh.id',  '$2y$10$HASH_CONTOH_5', 'pendamping');

INSERT INTO anak (id_anak, nama_pengguna, pin_hash, avatar, tanggal_daftar, id_pengguna) VALUES
 (1, 'adit_kelinci', '$2y$10$HASH_PIN_1', 'kelinci.png', '2026-10-25 08:00:00', 1),
 (2, 'sari_kucing',  '$2y$10$HASH_PIN_2', 'kucing.png',  '2026-10-25 08:05:00', 1),
 (3, 'bima_singa',   '$2y$10$HASH_PIN_3', 'singa.png',   '2026-10-26 09:00:00', 2),
 (4, 'citra_bebek',  '$2y$10$HASH_PIN_4', NULL,          '2026-10-26 09:10:00', 2),
 (5, 'dina_panda',   '$2y$10$HASH_PIN_5', 'panda.png',   '2026-10-27 10:00:00', 3),
 (6, 'eko_gajah',    '$2y$10$HASH_PIN_6', 'gajah.png',   '2026-10-27 10:05:00', 3);

INSERT INTO materi (id_materi, judul, kategori, isi, gambar, urutan) VALUES
 (1, 'Mengenal Huruf A sampai E',   'huruf',     'A untuk Apel, B untuk Bola, C untuk Cicak, D untuk Domba, E untuk Es.', 'huruf_ae.png',     1),
 (2, 'Suku Kata Ba Bi Bu',          'suku kata', 'Ba, Bi, Bu, Be, Bo. Ayo ucapkan bersama!',                            'suku_ba.png',      2),
 (3, 'Membaca Kata Sederhana',      'kata',      'i-bu = ibu, sa-pi = sapi, ba-bi = babi.',                              'kata_ibu.png',     3),
 (4, 'Mengenal Angka 1 sampai 5',   'angka',     'Hitung apel di meja: 1, 2, 3, 4, 5.',                                  'angka_15.png',     4),
 (5, 'Menghitung Benda',            'berhitung', 'Ada 3 bola dan 2 bola. Berapa semuanya?',                              'hitung_benda.png', 5),
 (6, 'Penjumlahan Dasar',           'berhitung', '1 + 1 = 2, 2 + 1 = 3.',                                                NULL,               6);

INSERT INTO soal (id_soal, pertanyaan, gambar, id_materi) VALUES
 (1,  'Huruf apa untuk gambar apel?',          NULL, 1),
 (2,  'Huruf apa untuk gambar bola?',          NULL, 1),
 (3,  'Mana yang dibaca "ba"?',                NULL, 2),
 (4,  'Mana yang dibaca "bu"?',                NULL, 2),
 (5,  'Kata apa untuk gambar sapi?',           NULL, 3),
 (6,  'Kata apa untuk gambar ibu?',            NULL, 3),
 (7,  'Ada 3 apel di meja. Berapa jumlahnya?', NULL, 4),
 (8,  'Angka berapa setelah 4?',               NULL, 4),
 (9,  '2 bola ditambah 1 bola, jadi berapa?',  NULL, 5),
 (10, '4 kucing, 1 pergi. Sisa berapa?',       NULL, 5);

INSERT INTO pilihan_jawaban (id_pilihan, teks_pilihan, benar, id_soal) VALUES
 (1,  'A', 1, 1),  (2,  'B', 0, 1),  (3,  'C', 0, 1),
 (4,  'A', 0, 2),  (5,  'B', 1, 2),  (6,  'C', 0, 2),
 (7,  'ba', 1, 3), (8,  'bi', 0, 3), (9,  'bu', 0, 3),
 (10, 'ba', 0, 4), (11, 'bi', 0, 4), (12, 'bu', 1, 4),
 (13, 'sapi', 1, 5), (14, 'babi', 0, 5), (15, 'ibu', 0, 5),
 (16, 'sapi', 0, 6), (17, 'ibu', 1, 6),  (18, 'babi', 0, 6),
 (19, '2', 0, 7), (20, '3', 1, 7), (21, '5', 0, 7),
 (22, '3', 0, 8), (23, '5', 1, 8), (24, '1', 0, 8),
 (25, '2', 0, 9), (26, '3', 1, 9), (27, '4', 0, 9),
 (28, '2', 0, 10), (29, '3', 1, 10), (30, '5', 0, 10);

INSERT INTO game (id_game, nama_game, deskripsi) VALUES
 (1, 'Cocokkan Huruf dan Gambar', 'Pasangkan huruf dengan gambar yang awalnya sama.'),
 (2, 'Hitung Buah',               'Hitung buah lalu pilih angkanya.'),
 (3, 'Tebak Suku Kata',           NULL);

INSERT INTO percobaan_kuis (id_percobaan, waktu_mulai, waktu_selesai, skor, id_anak, id_materi) VALUES
 (1,  '2026-10-28 09:00:00', '2026-10-28 09:05:00',  80, 1, 4),
 (2,  '2026-10-29 09:00:00', '2026-10-29 09:04:00', 100, 1, 4),
 (3,  '2026-10-28 10:00:00', '2026-10-28 10:07:00',  60, 2, 1),
 (4,  '2026-10-29 10:00:00', '2026-10-29 10:06:00',  80, 2, 1),
 (5,  '2026-10-30 08:30:00', '2026-10-30 08:36:00',  40, 3, 2),
 (6,  '2026-10-31 08:30:00', '2026-10-31 08:35:00', 100, 3, 2),
 (7,  '2026-10-30 09:30:00', '2026-10-30 09:38:00',  60, 4, 3),
 (8,  '2026-11-01 09:00:00', '2026-11-01 09:06:00',  80, 5, 5),
 (9,  '2026-11-02 09:00:00', '2026-11-02 09:05:00', 100, 5, 4),
 (10, '2026-11-03 09:00:00', NULL,                    0, 1, 3);

INSERT INTO percobaan_game (id_percobaan_game, waktu_mulai, waktu_selesai, skor, id_anak, id_game) VALUES
 (1, '2026-10-28 09:10:00', '2026-10-28 09:18:00',  60, 1, 1),
 (2, '2026-10-29 09:10:00', '2026-10-29 09:17:00',  80, 1, 1),
 (3, '2026-10-28 10:15:00', '2026-10-28 10:25:00',  50, 2, 1),
 (4, '2026-10-30 08:45:00', '2026-10-30 08:52:00',  70, 3, 1),
 (5, '2026-10-31 08:45:00', '2026-10-31 08:54:00',  90, 3, 2),
 (6, '2026-11-01 09:15:00', '2026-11-01 09:22:00',  40, 4, 1),
 (7, '2026-11-01 09:30:00', '2026-11-01 09:41:00', 100, 5, 2),
 (8, '2026-11-02 09:20:00', NULL,                    0, 5, 1);
