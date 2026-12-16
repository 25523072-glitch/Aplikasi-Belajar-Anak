-- =====================================================================
-- 03_query.sql : Query untuk halaman aplikasi Website Pembelajaran Anak
-- Kelompok Ayam Sayur. Jalankan setelah 01_skema.sql dan 02_data.sql.
-- Query ini yang nanti dipanggil dari PHP. Semua berupa SELECT (tidak mengubah data).
-- =====================================================================
USE belajar_anak;

-- Q1
-- Pertanyaan bisnis : Apa saja hasil kuis anak-anak milik Ibu Rina (nama anak, materi, skor, waktu)?
-- Halaman/fitur     : Dashboard pendamping > Riwayat belajar anak (jalur uji P19: PENGGUNA > ANAK > PERCOBAAN_KUIS)
-- Teknik            : JOIN 4 tabel (pengguna, anak, percobaan_kuis, materi)
-- Jumlah baris      : 5
SELECT a.nama_pengguna, m.judul, k.skor, k.waktu_mulai
FROM pengguna u
JOIN anak a ON a.id_pengguna = u.id_pengguna
JOIN percobaan_kuis k ON k.id_anak = a.id_anak
JOIN materi m ON m.id_materi = k.id_materi
WHERE u.email = 'rina@contoh.id'
ORDER BY k.waktu_mulai;

-- Q2
-- Pertanyaan bisnis : Materi apa yang belum punya soal kuis?
-- Halaman/fitur     : Halaman admin > Kelola materi dan soal
-- Teknik            : LEFT JOIN + IS NULL
-- Jumlah baris      : 1
SELECT m.id_materi, m.judul
FROM materi m
LEFT JOIN soal s ON s.id_materi = m.id_materi
WHERE s.id_soal IS NULL;

-- Q3
-- Pertanyaan bisnis : Anak mana yang rata-rata skor kuisnya 70 ke atas, dan berapa bintangnya? (hanya kuis yang sudah selesai)
-- Halaman/fitur     : Dashboard pendamping > Ringkasan skor dan bintang
-- Teknik            : GROUP BY + HAVING + CASE (bintang dihitung dari skor, tidak disimpan)
-- Jumlah baris      : 4
SELECT a.nama_pengguna,
       COUNT(*) AS jumlah_kuis,
       ROUND(AVG(k.skor), 1) AS rata_skor,
       CASE WHEN AVG(k.skor) >= 80 THEN 3
            WHEN AVG(k.skor) >= 50 THEN 2
            ELSE 1 END AS bintang
FROM anak a
JOIN percobaan_kuis k ON k.id_anak = a.id_anak
WHERE k.waktu_selesai IS NOT NULL
GROUP BY a.id_anak, a.nama_pengguna
HAVING AVG(k.skor) >= 70
ORDER BY rata_skor DESC;

-- Q4
-- Pertanyaan bisnis : Percobaan kuis mana yang skornya di atas rata-rata seluruh kuis yang sudah selesai?
-- Halaman/fitur     : Halaman hasil kuis > Pencapaian terbaik
-- Teknik            : Subquery (AVG) di WHERE
-- Jumlah baris      : 6
SELECT k.id_percobaan, a.nama_pengguna, k.skor
FROM percobaan_kuis k
JOIN anak a ON a.id_anak = k.id_anak
WHERE k.skor > (SELECT AVG(skor)
                FROM percobaan_kuis
                WHERE waktu_selesai IS NOT NULL)
ORDER BY k.skor DESC, k.id_percobaan;

-- Q5
-- Pertanyaan bisnis : Soal apa saja beserta pilihan jawabannya untuk materi 'Mengenal Angka 1 sampai 5'?
-- Halaman/fitur     : Halaman kuis (jalur uji P19: MATERI > SOAL > PILIHAN_JAWABAN)
-- Teknik            : JOIN 3 tabel (materi, soal, pilihan_jawaban)
-- Jumlah baris      : 6
SELECT s.id_soal, s.pertanyaan, p.teks_pilihan, p.benar
FROM materi m
JOIN soal s ON s.id_materi = m.id_materi
JOIN pilihan_jawaban p ON p.id_soal = s.id_soal
WHERE m.judul = 'Mengenal Angka 1 sampai 5'
ORDER BY s.id_soal, p.id_pilihan;

-- Q6
-- Pertanyaan bisnis : Berapa menit total waktu kuis setiap anak? (ukuran minat/pemakaian dari charter)
-- Halaman/fitur     : Halaman admin > Laporan pemakaian
-- Teknik            : GROUP BY + SUM + TIMESTAMPDIFF (durasi dihitung, tidak disimpan)
-- Jumlah baris      : 5
SELECT a.nama_pengguna,
       SUM(TIMESTAMPDIFF(MINUTE, k.waktu_mulai, k.waktu_selesai)) AS total_menit_kuis
FROM anak a
JOIN percobaan_kuis k ON k.id_anak = a.id_anak
WHERE k.waktu_selesai IS NOT NULL
GROUP BY a.id_anak, a.nama_pengguna
ORDER BY total_menit_kuis DESC, a.nama_pengguna;
