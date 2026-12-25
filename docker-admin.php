<?php
// Only run from the local Compose web container, before Apache starts.
if (PHP_SAPI !== 'cli' || getenv('TK_DEMO_ADMIN') !== '1') exit;
require __DIR__ . '/database.php';
if (sql('SELECT 1 FROM administrators LIMIT 1')->fetchColumn()) exit;

// Version 1 requires a password change before privileged edits.
sql('INSERT INTO administrators (id, secret, version_no) VALUES (1, ?, 1)
     ON DUPLICATE KEY UPDATE id = id', password_hash('1234', PASSWORD_DEFAULT));
