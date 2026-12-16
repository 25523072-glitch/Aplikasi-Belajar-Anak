# TamanKata

**Belajar, Bermain, dan Bertumbuh!** Website edukasi Bahasa Indonesia untuk anak usia 4–6 tahun bersama orang tua atau guru. Proyek PABW dan MPTI Kelompok Ayam Sayur.

## Jalankan di XAMPP

1. Salin proyek ke folder `htdocs/tamankata` pada instalasi XAMPP. Aktifkan Apache dan MySQL. Dibutuhkan PHP 8.1+ dengan PDO MySQL dan mbstring.
2. Buka phpMyAdmin di `http://localhost/phpmyadmin/`. Dari database baru, impor `docs/erd/01_skema.sql`, lalu pilih database `belajar_anak` dan impor `docs/erd/02_data_awal.sql` satu kali. Kedua berkas ditujukan untuk instalasi baru.
3. Pengaturan bawaan lokal memakai MySQL di `127.0.0.1:3306`, akun `root`, dan kata sandi kosong. Untuk pengaturan lain, salin isi `config/database.php` dalam bentuk array DSN, user, dan password ke `config/database.local.php`, atau gunakan variabel lingkungan `TAMANKATA_DSN`, `TAMANKATA_DB_USER`, dan `TAMANKATA_DB_PASSWORD`.
4. Buka `http://localhost/tamankata/`. Pilih **Daftar akun**, isi nama pengguna dan buat PIN. Saat daftar, avatar boleh dilewati. Saat masuk, pilih salah satu avatar. Pilihannya bebas setiap kali masuk. Setelah mendaftar, anak langsung masuk dan orang tua dapat melihat progres melalui **Skor Saya** bersama anak.
5. Untuk menyiapkan admin, buat baris berperan `admin` pada tabel `pengguna` melalui phpMyAdmin. Isi `password_hash` dengan hasil fungsi PHP `password_hash()`. Admin masuk melalui `http://localhost/tamankata/admin/login.php`.

## Cara kerja

- **Presentasi** — HTML dan CSS pastel dengan JavaScript Vanilla untuk timer, suara perangkat, dan tombol cetak.
- **Aplikasi** — PHP Native memeriksa peran, memverifikasi identitas, dan menilai jawaban di server. Jawaban kuis dan game diterima melalui POST.
- **Data** — MySQL/MariaDB menyimpan konten dan riwayat. Isi dan gambar sederhana disimpan sebagai teks dan emoji, sehingga materi tetap terbuka tanpa aset dari CDN.

Alur demo dimulai dari akun anak, materi, kuis, hasil, dan permainan. Orang tua mendampingi secara langsung dan dapat melihat riwayat melalui Skor Saya. Admin dapat mengelola materi serta soal beserta empat pilihan, memeriksa materi tanpa soal, dan melihat durasi kuis.

Folder `akun/`, `materi/`, `kuis/`, `game/`, `skor/`, dan `admin/` mengikuti pembagian modul SDD. `config/` memuat koneksi, autentikasi, tampilan bersama, dan pengelolaan percobaan. `assets/` memuat CSS serta JavaScript.

## Pengujian

Di salinan database uji yang sudah diberi data awal, jalankan `python docs/pengujian.py http://localhost/tamankata` (Python 3 hanya diperlukan untuk pengujian ini). Skrip membuat akun uji dengan nama unik. Untuk uji penerimaan, ikuti skenario dalam [rancangan dan keputusan](docs/rancangan.md). Audio memakai suara Bahasa Indonesia yang disediakan browser atau sistem. Fungsi cetak memakai dialog cetak browser.

## Jalankan dengan Docker Compose

Docker Desktop harus berjalan dalam mode Linux containers. Untuk server Linux, gunakan Docker Engine dengan plugin Compose. Jalankan perintah dari folder proyek.

1. Jika `.env` belum ada, salin `.env.example` menjadi `.env`. Isi `TAMANKATA_DB_PASSWORD` dan `TAMANKATA_ROOT_PASSWORD` dengan dua kata sandi acak yang berbeda. Simpan file ini secara lokal.
2. Jalankan `docker compose up -d --build --wait` dan buka `http://localhost:8080/`. Jika port 8080 sudah dipakai, ubah `TAMANKATA_PORT` di `.env` lalu jalankan kembali perintah yang sama.
3. Skema dan data awal dimuat ketika volume MariaDB pertama kali dibuat. Data Docker terpisah dari XAMPP. Untuk memindahkan akun dan riwayat XAMPP, gunakan ekspor SQL dan rencanakan impor sebelum mengisi database tujuan agar data awal tidak bentrok.
4. Untuk melihat status, gunakan `docker compose ps`. Untuk melihat log, gunakan `docker compose logs web db`. Untuk menghentikan sementara, gunakan `docker compose stop`. Volume MariaDB menyimpan akun dan skor, sehingga hindari `docker compose down -v` jika data masih dibutuhkan.

Untuk hosting publik di VPS, salin proyek, buat `.env` khusus server, dan jalankan Compose. Pasang reverse proxy HTTPS pada host yang meneruskan domain ke `127.0.0.1:8080`. Setel `TAMANKATA_HTTPS=1` di `.env` server setelah HTTPS aktif agar cookie sesi selalu memakai atribut Secure. MariaDB hanya bisa diakses melalui jaringan internal Docker. Cadangkan database secara berkala.
