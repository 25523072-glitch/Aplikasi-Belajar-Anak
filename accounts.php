<?php

$familyAction = in_array($op, ['editChild', 'resetChildPin'], true);
if ($familyAction) {
    check($adult, 'Masuk sebagai pendamping.');
    $op = $op === 'editChild' ? 'editUser' : 'resetSecret';
} else check($canEdit, 'Masuk sebagai admin terlebih dahulu.');
if ($op === 'directory') {
    $accounts = sql('SELECT u.id,u.login,0 AS avatar,u.parent,COALESCE(a.disabled,0) AS disabled,
    (SELECT COUNT(*) FROM attempts t WHERE t.child=u.id) AS sessions
    FROM users u LEFT JOIN account_access a ON u.id=a.user_id ORDER BY u.login')->fetchAll();
    send(compact('accounts'));
}
$id = (int)($x['id'] ?? 0);
$target = sql('SELECT id,login,parent,avatar FROM users WHERE id=?', $id)->fetch();
if ($familyAction) check($target && (int)$target['parent'] === (int)$uid, 'Profil anak tidak tersedia.');
$creating = $op === 'createUser';
check($creating || $target, 'Akun tidak ditemukan.');
$child = $creating ? ($x['role'] ?? '') === 'child' : (bool)$target['parent'];
if ($op === 'progress') {
    check($child, 'Pilih profil anak.');
    send(['history' => sql('SELECT level_no,points,duration,played FROM attempts WHERE child=? ORDER BY id DESC', $id)->fetchAll()]);
}
if ($creating || $op === 'editUser') {
    $login = strtolower(trim($x['login'] ?? ''));
    check($child ? preg_match('/^[a-z0-9_]{3,24}$/D', $login) : strlen($login) <= 180 && filter_var($login, FILTER_VALIDATE_EMAIL), 'Periksa nama anak atau email pendamping.');
    availableLogin($login, $creating ? 0 : $id);
    $avatar = 0;
    if ($creating) {
        check(in_array($x['role'] ?? '', ['child', 'adult'], true));
        $parent = $child ? (int)($x['parent'] ?? 0) : 0;
        if ($child) check(sql('SELECT id FROM users WHERE id=? AND parent=0', $parent)->fetch(), 'Pilih pendamping untuk anak.');
    }
}
if ($creating || $op === 'resetSecret') {
    $secret = $x['secret'] ?? null;
    check(is_string($secret) && !str_contains($secret, "\0") && ($child ? preg_match('/^[0-9]{4,6}$/D', $secret) : strlen($secret) >= 8 && strlen($secret) <= 72 && trim($secret) !== ''), $child ? 'PIN harus terdiri dari 4–6 angka.' : 'Gunakan kata sandi sepanjang 8–72 byte.');
    if ($creating) {
        sql('INSERT INTO users(login,secret,parent,avatar) VALUES(?,?,?,?)', $login, password_hash($secret, PASSWORD_DEFAULT), $parent, $avatar);
        send(['id' => (int)$db->lastInsertId()]);
    }
    $ip = $_SERVER['REMOTE_ADDR'];
    sql('DELETE FROM failures WHERE stamp<?', time() - 300);
    check(sql('SELECT COUNT(*) FROM failures WHERE ip=?', $ip)->fetchColumn() < 15, 'Coba lagi dalam lima menit.');
    $proof = $familyAction ? ($x['parentPass'] ?? null) : ($x['adminPass'] ?? null);
    $hash = $familyAction ? sql('SELECT secret FROM users WHERE id=?', $uid)->fetchColumn() : $manager['secret'];
    if (!is_string($proof) || !password_verify($proof, $hash)) {
        sql('INSERT INTO failures VALUES(?,?)', $ip, time());
        send(['error' => $familyAction ? 'Kata sandi pendamping salah.' : 'Kata sandi admin salah.']);
    }
}
if ($op === 'statusUser') check(is_bool($x['disabled'] ?? null));
$db->beginTransaction();
if ($op === 'resetSecret') sql('UPDATE users SET secret=? WHERE id=?', password_hash($secret, PASSWORD_DEFAULT), $id);
if ($op === 'editUser') sql('UPDATE users SET login=?,avatar=? WHERE id=?', $login, $avatar, $id);
$disabled = $op === 'statusUser' ? (int)$x['disabled'] : (int)sql('SELECT disabled FROM account_access WHERE user_id=?', $id)->fetchColumn();
sql('REPLACE INTO account_access(user_id,disabled,stamp) VALUES(?,?,?)', $id, $disabled, bin2hex(random_bytes(16)));
$db->commit();
send(['id' => $id]);
