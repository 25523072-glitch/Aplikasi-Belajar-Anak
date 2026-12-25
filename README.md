# TamanKata

Website belajar membaca dan berhitung untuk anak 4–5 tahun bersama orang tua atau guru. Rekonstruksi mandiri berdasarkan halaman TamanKata dan dokumen kelompok Ayam Sayur. Akun, sesi, dan nilai di layanan lama tidak ikut dipindahkan.

## Docker untuk demo lokal

Dari folder hasil clone, jalankan `docker compose up -d --build`. Buka [TamanKata](http://localhost:8082), pilih **Masuk**, lalu gunakan `admin` dan `1234`. Ganti kata sandi saat pertama masuk. Akun lama tidak ditimpa.

Konfigurasi ini khusus demo di localhost. Kredensial default diketahui publik. Jangan gunakan untuk hosting atau data anak sungguhan. Lihat [panduan Docker](PABW.md) untuk konfigurasi lain.

## Menjalankan di Windows

Klik dua kali **Jalankan.cmd** dan buka [TamanKata lokal](http://127.0.0.1:8353/). Jika sudah berjalan, cukup buka tautannya. Tutup terminal untuk menghentikan server yang dijalankan dari berkas ini. Skrip mencari PHP di D:\xampp\php lalu PATH.

Di sistem lain, gunakan PHP 8.2+ dengan PDO SQLite atau PDO MySQL. Dari direktori proyek jalankan `php -S 127.0.0.1:8353 -t public`. Pastikan folder storage dapat ditulis PHP. SQLite akan membuat storage/taman.db saat dipakai pertama kali.

## Memulai bersama anak

1. Buka **Ruang pendamping** di bagian bawah halaman. Pilih **Buat akun pendamping** dan isi email serta kata sandi minimal delapan karakter.
2. Buat profil anak dengan nama panggilan unik 3–24 karakter (huruf, angka, garis bawah). Gunakan PIN 4–6 angka. Semua profil memakai Ayam. Untuk profil lama tanpa PIN, atur PIN di ruang pendamping.
3. Keluar, pilih **Masuk**, lalu gunakan nama dan PIN anak. Kegiatan tamu hanya tersimpan selama sesi dan tidak dipindahkan saat masuk.
4. Ketuk tujuan peta, buka materi atau mulai kuis. Satu jawaban benar membuka level berikutnya. Lima soal per level menghasilkan maksimal 35 bintang terbaik. Nilai terbaik tidak berkurang saat mengulang. Tiga permainan bebas dapat diakses lewat **Permainan**.
5. Buka **Bintang** untuk melihat hasil dan mencetak sertifikat setelah memperoleh bintang. Peringkat Expo menggunakan nomor peserta. Pendamping dapat masuk kembali untuk melihat riwayat, durasi dan rata-rata setiap anak.
6. Narasi bawaan diputar dari 145 MP3 berbahasa Indonesia di public/suara, dibuat dengan suara sintetis Microsoft Gadis Neural. Huruf, suku kata, instruksi dan pujian memakai tempo serta jeda berbeda. Jika pemutaran otomatis dibatasi, ketuk Dengarkan. Hanya materi baru atau rekaman yang gagal dimuat memakai suara Indonesia dari perangkat. Tidak diperlukan panggilan layanan sintesis eksternal untuk memutar MP3 bawaan. Periksa izin distribusi audio sebelum publikasi.

## Struktur dan hosting

- public/ berisi antarmuka dan api.php. Hanya folder ini yang menjadi document root. Simpan database.php, buat-admin.php, content.php dan storage/ di luarnya. Jangan unggah seluruh proyek ke direktori publik.
- content.php memuat materi dan bank soal awal. Perubahan pengelola disimpan di tabel edits. users menghubungkan profil anak ke pendamping. attempts mencatat hasil dan durasi sesi selesai. failures mencatat pembatasan percobaan masuk. Nilai kuis dan pasangan kartu diperiksa server.
- Untuk MySQL buat basis data kosong utf8mb4 dan akun khusus. Atur variabel lingkungan TK_DSN (contoh `mysql:host=localhost;dbname=tamankata;charset=utf8mb4`), TK_USER dan TK_PASS pada layanan PHP. Tabel dibuat otomatis saat koneksi pertama. Peralihan dari SQLite tidak memigrasikan isi secara otomatis.
- Untuk memasang admin pada database baru, jalankan php buat-admin.php dari terminal di direktori proyek dengan konfigurasi database yang sama. Masuk melalui menu Admin di bagian bawah atau /#admin memakai nama admin dan kata sandi sementara dari storage/Akses-Admin.txt. Ganti kata sandi saat masuk pertama. Berkas ini bersifat pribadi dan tidak termasuk ZIP. Akun admin tidak terhubung dengan akun pendamping. Admin dapat mengelola materi, soal per misi, ringkasan pemakaian dan laporan CSV agregat. Pengaturan TK_ADMIN lama tidak lagi digunakan.
- Gunakan HTTPS dan server produksi. Uji MySQL, pembatasan akses, pencadangan, penghapusan data, persetujuan pendamping dan suara pada perangkat sasaran sebelum mengundang keluarga. Belum ada verifikasi email atau pemulihan kata sandi otomatis. Server bawaan PHP hanya untuk pengembangan lokal.
- Font Nunito disertakan dengan lisensi OFL di public/OFL.txt. Ilustrasi peta dan Pipi dibuat dengan SVG. Emoji mengikuti sistem operasi.

## Pengujian

Jalankan `node test.mjs` dengan Node.js 22+ dan PHP. Atur variabel PHP ke lokasi executable bila di luar D:\xampp. Pengujian memakai port lokal 18356 dan SQLite sementara, mencakup login, PIN salah, izin, penguncian misi, semua level dan permainan, serta pemisahan riwayat. Gunakan satu tab aktif per sesi anak.

## Pengelolaan akun

Masuk melalui /#admin/accounts. Setelah mengganti kata sandi awal, pilih Akun & progres. Cari nama anak atau email, lalu buka akun. Admin bisa menambah pendamping, menambahkan anak di bawah pendamping, mengubah email atau nama anak, dan menonaktifkan atau mengaktifkan kembali akun. Perubahan berlaku per akun. Menonaktifkan pendamping tidak memblokir anak secara otomatis.

Pilih anak untuk melihat bintang terbaik tiap misi, rata-rata semua kuis, durasi, dan riwayat permainan. Hanya sesi selesai dari akun terdaftar yang tercatat. Sebelum reset, verifikasi identitas pendamping. Masukkan kata sandi baru atau PIN baru dua kali lalu masukkan kata sandi admin. Admin perlu menyampaikan akses baru secara pribadi kepada pendamping. Sistem tidak mengirim email otomatis dan tidak menampilkan rahasia lama. Setelah perubahan, sesi akun yang bersangkutan berakhir pada permintaan berikutnya.

Saat memasang pembaruan, simpan accounts.php bersama database.php di luar public. Tabel account_access dibuat otomatis tanpa menghapus akun lama.

## Ruang pendamping dan peta

Pilih anak di Ruang pendamping untuk melihat grafik tujuh kuis terakhir. Pilih misi untuk menyaring grafik dan ketuk batang untuk rincian tanggal, jam dan nilai. Ringkasan di atas grafik menghitung semua kegiatan anak. Edit nama di Pengaturan profil. Reset PIN memerlukan kata sandi pendamping. Anak harus masuk kembali setelah perubahan profil atau PIN.

Geser peta ke samping dengan dua jari pada touchpad, seret dengan mouse, usap layar, atau gunakan panah kiri dan kanan saat peta difokuskan. Peta tidak memakai zoom.

## Login dan pemulihan
Masuk lewat menu Akun dengan nama anak, email pendamping atau admin. Nama anak dan bagian email sebelum @ harus unik. Nama admin dicadangkan.

Pilih Lupa kata sandi atau PIN di halaman masuk. Pendamping dapat membuat kode lewat Pengaturan profil anak. Admin dapat membuat kode lewat Akun & progres setelah memilih akun. Untuk admin, jalankan php kode-admin.php di folder proyek pada server dengan konfigurasi database yang sama. Kode hanya berlaku sekali selama 15 menit. Penerbitan kode baru menggantikan kode sebelumnya.

## Kode melalui email
Jalankan Atur-Email.cmd pada komputer server. Gunakan sandi aplikasi Gmail khusus TamanKata. Pengaturan disimpan di storage/mail.json di luar public. Jangan bagikan berkas tersebut. Server lain dapat memakai TK_MAIL_FROM, TK_ADMIN_EMAIL dan TK_MAIL_PASSWORD. Aktifkan ekstensi cURL PHP dengan dukungan SMTPS dan sertifikat CA yang valid.
Di menu Akun pilih Lupa kata sandi atau PIN, ketik identitas akun dan tekan Kirim kode ke email. Kode anak dikirim ke pendamping terhubung. Kode manual tetap tersedia.
