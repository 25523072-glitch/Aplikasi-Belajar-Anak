# Rancangan dan keputusan TamanKata

| Acuan | Penerapan |
| --- | --- |
| SRS dan SDD | Tiga lapis, delapan tabel, hasil dan skor di server, empat pilihan dan satu jawaban benar. Akses aktif terdiri dari akun anak dan admin. |
| Studi Pengguna | Anak TK usia 4–6, latihan bunyi, sajak, suku kata, arti kata, dan urutan benda konkret → gambar → angka. |
| Worksheet P14 | Alur demo materi → kuis → game. Usia 5–8 pada worksheet digantikan target 4–6 dari Studi Pengguna, SRS, SDD dan Charter. |
| WBS dan Project Planning | Materi dan kuis menjadi alur inti. Mencocokkan Huruf dan Gambar menjadi permainan pertama, lalu dua game SRS. Leaderboard, cetak sertifikat, dan admin melengkapi tahap lanjutan. |
| Project Charter | Kuis dan game mengukur aktivitas. Charter menyebut target rata-rata 10–15 menit per sesi, sementara worksheet mencatat 10% tanpa penyebut. Laporan aplikasi mengukur detik aktivitas yang selesai dari waktu mulai dan selesai. Pengukuran target sesi penuh adalah bagian evaluasi proyek. |

SRS memberi ruang untuk PIN opsional, sementara SDD mewajibkan `pin_hash`. Proyek mewajibkan PIN 4–6 digit. Avatar boleh dilewati saat daftar. Saat masuk, satu avatar wajib dipilih untuk tampilan dan pilihannya bebas. Logout memakai POST agar perubahan sesi terlindungi token formulir. SDD menyisakan aturan jumlah jawaban benar sebagai pertanyaan terbuka. Brief menetapkan tepat satu, sehingga PHP memvalidasi opsi dan membatasi kuis siap dimainkan pada 5–10 soal.

Progres dan kunci jawaban percobaan aktif dipegang oleh PHP Session. Sesi menyimpan jumlah benar dan jumlah soal untuk tampilan hasil kuis terbaru. Skema SDD menyimpan skor dan waktu saja, sehingga riwayat jangka panjang menampilkan skor, bintang dan durasi. Kuis disimpan saat jawaban terakhir diterima. Tombol Lihat hasil membuka rincian hasil. Percobaan yang belum lengkap memiliki waktu selesai kosong dan dikecualikan dari laporan. Kuis yang sudah dimulai menggunakan salinan soal dari saat mulai agar perubahan admin tidak mengubah skor di tengah permainan. Materi yang terhubung ke percobaan dilindungi oleh foreign key.

## Revisi pendaftaran akun

Pendaftaran publik memakai satu akun untuk anak dengan nama pengguna dan PIN. Avatar boleh dilewati saat daftar. Saat masuk, anak wajib memilih avatar dan bebas menggantinya. Orang tua mendampingi langsung dan bisa membuka Skor Saya bersama anak. Akun pendamping publik dan dashboard pendamping dihapus dari alur aktif. Skema delapan tabel tetap digunakan. Pendaftaran baru memakai satu pemilik internal yang tidak dapat masuk untuk memenuhi relasi foreign key, sementara akun anak lama masih bisa masuk. Admin tetap masuk dari halaman khusus tanpa pendaftaran publik.

## ERD

```mermaid
erDiagram
    pengguna ||--o{ anak : mendampingi
    anak ||--o{ percobaan_kuis : mengerjakan
    materi ||--o{ percobaan_kuis : diuji
    materi ||--o{ soal : memiliki
    soal ||--o{ pilihan_jawaban : memiliki
    anak ||--o{ percobaan_game : memainkan
    game ||--o{ percobaan_game : dicoba
```

Nama PK, FK dan atribut tersedia pada [skema SQL](erd/01_skema.sql).

## Use case

```mermaid
flowchart LR
    Anak --> A([Masuk dan membaca materi])
    Anak --> B([Kuis dan bermain])
    Anak --> C([Skor, peringkat, dan sertifikat])
    Anak --> D([Daftar satu akun])
    Admin --> F([Kelola materi, soal, dan jawaban])
    Admin --> G([Lihat materi tanpa soal dan laporan durasi])
```

## Alur kuis

```mermaid
flowchart TD
    Login --> Beranda --> Materi --> Mulai
    Mulai --> Soal
    Soal --> Pilih[POST pilihan]
    Pilih --> Valid{Pilihan dari soal aktif?}
    Valid -->|Tidak| Soal
    Valid -->|Ya| Feedback[Nilai dan tampilkan umpan balik]
    Feedback --> Lagi{Masih ada soal?}
    Lagi -->|Ya| Soal
    Lagi -->|Tidak| Hasil[Simpan skor dan waktu setelah jawaban terakhir]
    Hasil -->|Ulangi| Mulai
    Hasil -->|Selesai| Beranda
```

Orang tua meninjau riwayat melalui Skor Saya bersama anak. Admin mengikuti masuk → pilih materi → tambah atau edit materi dan soal → tinjau laporan. Anak dapat membuka game dari beranda setelah masuk.

## Wireframe ringkas

| Layar | Susunan |
| --- | --- |
| L1 Mulai | Logo di kepala halaman, maskot dan sambutan di kiri, formulir anak di kanan. Pada ponsel, formulir mengikuti sambutan. |
| L2 Beranda | Navigasi, sapaan dengan avatar, ringkasan bintang dan skor, tiga kartu belajar atau bermain. |
| L3 Soal | Timer dan skor di atas progres, ilustrasi dan teks soal di tengah, empat tombol pilihan besar. |
| L4 Hasil | Bintang, skor, jawaban benar, durasi, pencapaian, dan tombol ulangi atau kembali. |

## Skenario uji penerimaan

Coba alur anak dari masuk hingga menyelesaikan kuis pada desktop dan ponsel. Periksa kemudahan memilih avatar, membaca soal, mengetahui jawaban sudah diterima, dan berpindah ke aktivitas berikutnya. Uji cetak sertifikat pada pratinjau cetak dan audio pada perangkat bersuara Bahasa Indonesia. Daftarkan dua akun anak untuk memastikan riwayat setiap akun tampil sesuai sesi. Sebagai admin, coba simpan materi dan soal, tandai satu jawaban, lalu coba hapus materi yang punya percobaan. Catat hasil uji perangkat dan masukan anak bersama pendamping untuk UAT.
