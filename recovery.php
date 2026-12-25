<?php
$ip = $_SERVER['REMOTE_ADDR'];
sql('DELETE FROM failures WHERE stamp<?', time() - 300);
check(sql('SELECT COUNT(*) FROM failures WHERE ip=?', $ip)->fetchColumn() < 15, 'Coba lagi dalam lima menit.');
function rejectRecovery()
{
    global $ip;
    sql('INSERT INTO failures VALUES(?,?)', $ip, time());
    send(['error' => 'Data belum cocok atau kode kedaluwarsa.']);
}
if ($op === 'issueCode') {
    $target = sql('SELECT id,parent,secret FROM users WHERE id=?', (int)($x['id'] ?? 0))->fetch();
    check($target && ($canEdit || ($adult && (int)$target['parent'] === $uid)), 'Akses ditolak.');
    $proof = $canEdit ? $manager['secret'] : sql('SELECT secret FROM users WHERE id=?', $uid)->fetchColumn();
    if (!password_verify($x['proof'] ?? '', $proof)) rejectRecovery();
    send(['code' => issueCode($target['id'], $target['secret'])]);
}
$name = strtolower(trim($x['name'] ?? ''));
$isAdmin = $name === 'admin';
$target = $isAdmin ? $manager : sql('SELECT * FROM users WHERE login=?', $name)->fetch();
$id = $isAdmin ? 0 : (int)($target['id'] ?? -1);
if ($op === 'mailCode') {
    require __DIR__ . '/mailer.php';
    $settings = mailSettings();
    check(
        function_exists('curl_init') && $settings['password'] && filter_var($settings['from'], FILTER_VALIDATE_EMAIL)
            && (!$isAdmin || filter_var($settings['admin'], FILTER_VALIDATE_EMAIL)),
        'Email belum diaktifkan. Gunakan kode pemulihan manual.'
    );
    sql('CREATE TABLE IF NOT EXISTS mail_requests (source_key VARCHAR(64), sent_at INT)');
    sql('DELETE FROM mail_requests WHERE sent_at<?', time() - 3600);
    $source = hash('sha256', 'ip:' . $ip);
    $key = hash('sha256', 'name:' . $name);
    check(sql('SELECT COUNT(*) FROM mail_requests WHERE source_key=?', $source)->fetchColumn() < 15, 'Batas permintaan tercapai. Coba lagi nanti.');
    check(!sql('SELECT 1 FROM mail_requests WHERE source_key=? AND sent_at>?', $key, time() - 60)->fetchColumn(), 'Tunggu satu menit sebelum meminta kode lagi.');
    sql('INSERT INTO mail_requests VALUES(?,?),(?,?)', $source, time(), $key, time());
    if (!$target) send([]);
    $child = !empty($target['parent']);
    $to = $isAdmin ? $settings['admin'] : ($child ? sql('SELECT login FROM users WHERE id=? AND parent=0', $target['parent'])->fetchColumn() : $target['login']);
    if (!$to) send([]);
    $recipient = hash('sha256', 'to:' . $to);
    if (sql('SELECT COUNT(*) FROM mail_requests WHERE source_key=?', $recipient)->fetchColumn() >= 6) send([]);
    sql('INSERT INTO mail_requests VALUES(?,?)', $recipient, time());
    $code = bin2hex(random_bytes(8));
    check(deliverCode($settings, $to, $code, $child), 'Email gagal dikirim. Coba lagi nanti atau gunakan kode manual.');
    sql('REPLACE INTO recovery_codes VALUES(?,?,?)', $id, hash('sha256', $target['secret'] . $code), time() + 900);
    send([]);
}
$code = strtolower(trim($x['code'] ?? ''));
$digest = hash('sha256', ($target['secret'] ?? '') . $code);
if (!$target || !sql('SELECT account_id FROM recovery_codes WHERE account_id=? AND digest=? AND expires>?', $id, $digest, time())->fetch()) rejectRecovery();
$new = $x['newPass'] ?? '';
$child = !empty($target['parent']);
check(is_string($new) && !str_contains($new, "\0") && trim($new) !== '' && strlen($new) <= 72 && ($child ? preg_match('/^[0-9]{4,6}$/D', $new) : strlen($new) >= ($isAdmin ? 12 : 8)), 'Periksa panjang kata sandi atau PIN.');
check(!password_verify($new, $target['secret']), 'Pilih kata sandi atau PIN yang berbeda.');
$db->beginTransaction();
check(sql('DELETE FROM recovery_codes WHERE account_id=? AND digest=? AND expires>?', $id, $digest, time())->rowCount() === 1, 'Minta kode baru.');
$hash = password_hash($new, PASSWORD_DEFAULT);
if ($isAdmin) {
    check(sql('UPDATE administrators SET secret=?,version_no=version_no+1 WHERE id=1 AND secret=?', $hash, $manager['secret'])->rowCount() === 1, 'Minta kode baru.');
} else {
    check(sql('UPDATE users SET secret=? WHERE id=? AND secret=?', $hash, $id, $target['secret'])->rowCount() === 1, 'Minta kode baru.');
    $access = sql('SELECT disabled FROM account_access WHERE user_id=?', $id)->fetchColumn();
    sql('REPLACE INTO account_access VALUES(?,?,?)', $id, (int)$access, bin2hex(random_bytes(16)));
}
$db->commit();
$_SESSION = [];
session_regenerate_id(true);
send([]);
