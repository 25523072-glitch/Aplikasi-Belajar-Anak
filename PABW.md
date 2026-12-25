# Praktikum PABW TamanKata

Buka Docker Desktop dan tunggu sampai mesin Linux aktif. Buka terminal di folder proyek. Demo lokal dapat berjalan tanpa file `.env`.

```powershell
docker compose config --quiet
docker compose up -d --build
docker compose ps
```

Buka http://127.0.0.1:8082 dan pilih Masuk. Jika tabel admin kosong, Docker membuat akun `admin` dengan kata sandi awal `1234`. Ganti saat pertama masuk. Restart tidak mengubah akun yang sudah ada.

Buka http://127.0.0.1:8081 dengan pengguna `taman` dan kata sandi `tamankata-local-demo` atau nilai `DB_PASSWORD` jika sudah dikonfigurasi. Pertahankan nilai yang sama selama memakai volume MySQL tersebut.

Kredensial demo bersifat publik. Gunakan hanya di localhost dengan data fiktif. Untuk menonaktifkan pembuatan admin demo, tetapkan `TK_DEMO_ADMIN=0` di `.env` sebelum menjalankan Docker pertama kali dan jalankan `docker compose exec web php buat-admin.php` untuk membuat admin. Tentukan juga `DB_PASSWORD` unik sebelum inisialisasi MySQL. Jangan unggah `.env`.

Data SQLite dan konfigurasi email lokal tidak disalin. Folder public terhubung langsung ke Apache. Setelah mengubah PHP di luar public, jalankan kembali perintah up dengan --build.

## Bukti progres

1. Simpan hasil docker compose ps saat tiga layanan berjalan dan tangkapan layar web serta daftar tabel phpMyAdmin.
2. Jalankan docker volume ls untuk melihat tamankata_mysql_data dan tamankata_app_storage.
3. Jalankan docker compose down lalu docker compose up -d dan masuk lagi dengan akun uji untuk membuktikan data bertahan. Hindari down -v karena menghapus volume.
4. Jika tim belum memiliki repositori, satu anggota menjalankan perintah berikut. Jika sudah ada, gunakan clone repositori tim.

```powershell
git init
git add .gitignore .dockerignore Dockerfile compose.yaml PABW.md README.md public *.php
git status --short
```

Periksa daftar berkas sebelum menjalankan git commit -m "Siapkan infrastruktur TamanKata". Pastikan .env dan data storage tidak ikut. Simpan hasil git log --oneline sebagai bukti. Bagikan melalui repositori tim sesuai arahan asisten.
