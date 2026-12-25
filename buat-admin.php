<?php
if (PHP_SAPI !== 'cli') exit;
require __DIR__ . '/database.php';
if (sql('SELECT COUNT(*) FROM administrators')->fetchColumn()) {
    echo "Admin sudah terdaftar. Tidak ada perubahan.\n";
    exit;
}
$pass = bin2hex(random_bytes(10));
$file = __DIR__ . '/storage/Akses-Admin.txt';
if (!is_dir(__DIR__ . '/storage')) mkdir(__DIR__ . '/storage', 0700);
$f = fopen($file, 'x');
if (!$f) exit("Berkas akses sudah ada atau tidak dapat ditulis.\n");
fwrite($f, "TamanKata | Akses awal admin\n\nBuka /#admin pada website TamanKata.\nNama pengguna: admin\nKata sandi sementara: " . $pass . "\n\nGanti kata sandi saat pertama masuk. Rahasiakan berkas ini.\n");
fclose($f);
sql("INSERT INTO administrators(id,secret,version_no) VALUES(1,?,1)", password_hash($pass, PASSWORD_DEFAULT));
echo "Akses awal tersimpan di storage/Akses-Admin.txt\n";
