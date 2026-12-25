<?php
if (PHP_SAPI !== 'cli') exit;
require __DIR__ . '/database.php';
$hash = sql('SELECT secret FROM administrators WHERE id=1')->fetchColumn();
if (!$hash) exit("Admin belum dibuat.");
echo "Kode pemulihan admin (15 menit): " . issueCode(0, $hash) . PHP_EOL;
