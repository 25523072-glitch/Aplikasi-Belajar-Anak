<?php

declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
date_default_timezone_set('Asia/Jakarta');
function send($data)
{
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function check($ok, $msg = 'Periksa kembali isianmu.')
{
    if (!$ok) send(['error' => $msg]);
}
set_exception_handler(function ($e) {
    error_log($e->__toString());
    send(['error' => 'Data belum tersimpan. Coba lagi sebentar.']);
});
check($_SERVER['REQUEST_METHOD'] === 'POST' && ($_SERVER['HTTP_X_TAMAN'] ?? '') === '1');
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
session_start();
require dirname(__DIR__) . '/content.php';
require dirname(__DIR__) . '/database.php';
foreach (sql('SELECT * FROM edits') as $r) {
    [$type, $l, $n] = explode('-', $r['item']);
    $record = json_decode($r['body'], true);
    if ($type === 'q') $bank[$l][$n] = $record;
    else $lessons[$n] = $record;
}
foreach ($bank as &$group) $group = array_filter($group);
unset($group);
$lessons = array_filter($lessons);
$x = json_decode(file_get_contents('php://input'), true);
$op = $x['op'] ?? '';
$uid = $_SESSION['id'] ?? 0;
$me = $uid ? sql('SELECT id,login,parent,0 AS avatar FROM users WHERE id=?', $uid)->fetch() : null;
if ($uid) {
    $access = sql('SELECT disabled,stamp FROM account_access WHERE user_id=?', $uid)->fetch();
    if (!$me || !empty($access['disabled']) || ($access['stamp'] ?? '') !== ($_SESSION['stamp'] ?? '')) {
        $_SESSION = [];
        session_regenerate_id(true);
        if ($op !== 'state') send(['error' => 'Akun diperbarui. Silakan masuk kembali.']);
        $uid = 0;
        $me = null;
    }
}
$adult = $me && !$me['parent'];
$manager = sql('SELECT secret,version_no FROM administrators WHERE id=1')->fetch();
$admin = $manager && (int)$manager['version_no'] === ($_SESSION['adminVersion'] ?? 0);
$firstLogin = $admin && (int)$manager['version_no'] === 1;
if ($op === 'adminLogin' || $op === 'changePassword') {
    $ip = $_SERVER['REMOTE_ADDR'];
    sql('DELETE FROM failures WHERE stamp<?', time() - 300);
    check(sql('SELECT COUNT(*) FROM failures WHERE ip=?', $ip)->fetchColumn() < 15, 'Tunggu lima menit sebelum mencoba lagi.');
    check($manager, 'Admin belum disiapkan. Jalankan buat-admin.php di server.');
    $changing = $op === 'changePassword';
    if ((!$changing && ($x['name'] ?? '') !== 'admin') || ($changing && !$admin) || !is_string($x['pass'] ?? null) || !password_verify($x['pass'], $manager['secret'])) {
        sql('INSERT INTO failures VALUES(?,?)', $ip, time());
        send(['error' => 'Nama admin atau kata sandi belum cocok.']);
    }
    $version = (int)$manager['version_no'];
    if ($changing) {
        $new = $x['newPass'] ?? '';
        check(is_string($new) && strlen($new) >= 12 && strlen($new) <= 72 && $new !== $x['pass'], 'Gunakan kata sandi baru sepanjang 12–72 byte.');
        check(sql('UPDATE administrators SET secret=?,version_no=version_no+1 WHERE id=1 AND version_no=?', password_hash($new, PASSWORD_DEFAULT), $version)->rowCount() === 1, 'Silakan masuk kembali.');
        $version++;
    }
    session_regenerate_id(true);
    $_SESSION = ['adminVersion' => $version];
    send([]);
}
$canEdit = $admin && !$firstLogin;
if (in_array($op, ['issueCode', 'recover', 'mailCode'], true)) require dirname(__DIR__) . '/recovery.php';
if (in_array($op, ['editChild', 'resetChildPin', 'directory', 'progress', 'createUser', 'editUser', 'resetSecret', 'statusUser'], true)) require dirname(__DIR__) . '/accounts.php';
$history = $uid && !$adult ? sql('SELECT * FROM attempts WHERE child=? ORDER BY id DESC', $uid)->fetchAll() : ($_SESSION['guest'] ?? []);
$best = array_fill(0, 7, 0);
foreach ($history as $row) if ($row['level_no'] < 7) $best[$row['level_no']] = max($best[$row['level_no']], (int)$row['points']);
$maxUnlocked = 0;
while ($maxUnlocked < 6 && $best[$maxUnlocked] > 0) $maxUnlocked++;
if ($admin) $maxUnlocked = 4;
if ($op === 'state') {
    $kids = $adult ? sql('SELECT id,login,0 AS avatar FROM users WHERE parent=?', $uid)->fetchAll() : [];
    foreach ($kids as &$kid) $kid['history'] = sql('SELECT * FROM attempts WHERE child=? ORDER BY id DESC', $kid['id'])->fetchAll();
    $board = sql('SELECT child, SUM(topscore) AS total FROM (SELECT child,level_no,MAX(points) AS topscore FROM attempts WHERE level_no<7 GROUP BY child,level_no) t GROUP BY child ORDER BY total DESC,child')->fetchAll();
    send(compact('maxUnlocked', 'me', 'kids', 'history', 'best', 'lessons', 'board', 'admin', 'firstLogin') + ($canEdit ? ['counts' => sql('SELECT COUNT(CASE WHEN parent=0 THEN 1 END) AS adults,COUNT(CASE WHEN parent>0 THEN 1 END) AS children FROM users')->fetch(), 'bank' => $bank, 'report' => sql('SELECT level_no,COUNT(*) AS amount,AVG(points) AS mean,SUM(duration) AS seconds FROM attempts GROUP BY level_no')->fetchAll()] : []));
}
if ($op === 'logout') {
    $_SESSION = [];
    session_regenerate_id(true);
    send([]);
}
if (in_array($op, ['login', 'register', 'add', 'child'])) {
    $child = in_array($op, ['child', 'add']);
    $name = strtolower(trim($x['name']));
    $pass = $x['pass'] ?? '';
    $av = 0;
    check($child ? preg_match('/^[a-z0-9_]{3,24}$/D', $name) : filter_var($name, FILTER_VALIDATE_EMAIL) && strlen($name) <= 180);
    check(strlen($pass) <= 72);
    $user = sql('SELECT u.*,a.disabled,a.stamp FROM users u LEFT JOIN account_access a ON a.user_id=u.id WHERE u.login=?', $name)->fetch();
    if ($op === 'register' || $op === 'add') {
        availableLogin($name);
        check($child ? ($adult && (preg_match('/^[0-9]{4,6}$/D', $pass))) : strlen($pass) >= 8);

        sql('INSERT INTO users(login,secret,parent,avatar) VALUES(?,?,?,?)', $name, password_hash($pass, PASSWORD_DEFAULT), $child ? $uid : 0, $av);
        if ($child) send(['id' => (int)$db->lastInsertId()]);
        $id = $db->lastInsertId();
    } else {
        $ip = $_SERVER['REMOTE_ADDR'];
        sql('DELETE FROM failures WHERE stamp<?', time() - 300);
        check(sql('SELECT COUNT(*) FROM failures WHERE ip=?', $ip)->fetchColumn() < 15, 'Tunggu lima menit sebelum mencoba lagi.');
        if (!$user || !empty($user['disabled']) || $child !== (bool)$user['parent'] || ($child && $pass === '') || !password_verify($pass, $user['secret'])) {
            sql('INSERT INTO failures VALUES(?,?)', $ip, time());
            send(['error' => $child ? ($pass === '' ? 'Minta pendamping mengatur PIN anak.' : 'Nama pengguna atau PIN anak belum cocok. Gunakan PIN terbaru.') : 'Data masuk belum cocok. Coba lagi.']);
        }
        $id = $user['id'];
    }
    session_regenerate_id(true);
    $_SESSION = ['id' => (int)$id, 'stamp' => $user['stamp'] ?? ''];
    send([]);
}
if ($op === 'edit') {
    check($canEdit && preg_match('/^([qm])-([0-6])-([0-9]+)$/D', $x['item'], $parts));
    [, $type, $l, $n] = $parts;
    $v = $x['value'];
    if ($v) {
        check(is_array($v) && count($v) === ($type === 'q' ? 6 : 3));
        if ($type === 'q') check(count(array_unique(array_slice($v, 2))) === 4, 'Pilihan harus berbeda.');
        else check(is_array($v[2]) && count($v[2]));
        foreach ($type === 'q' ? $v : [$v[0], $v[1], ...$v[2]] as $s) check(is_string($s) && trim($s) !== '');
    } else check($type === 'q' ? count($bank[$l]) > 5 : count($lessons) > 1, 'Pertahankan minimal lima soal dan satu materi.');
    sql('REPLACE INTO edits(item,body) VALUES(?,?)', $x['item'], json_encode($v));
    send([]);
}
function finish($l, $points)
{
    global $uid, $adult;
    $row = ['level_no' => $l, 'points' => $points, 'duration' => time() - $_SESSION['run']['start'], 'played' => date('Y-m-d H:i:s')];
    if ($uid && !$adult) sql('INSERT INTO attempts(child,level_no,points,duration,played) VALUES(?,?,?,?,?)', $uid, ...array_values($row));
    else $_SESSION['guest'][] = $row;
    unset($_SESSION['run']);
    return $row;
}
if ($op === 'start') {
    $l = (int)$x['level'];
    check($l >= 0 && $l <= 9);
    check($l >= 7 || $l <= $maxUnlocked, $admin ? 'Misi ini terkunci untuk admin.' : 'Kumpulkan satu bintang di misi sebelumnya.');
    $list = $bank[$l] ?? [];
    if ($l === 7) foreach ([['ku', '🐱 Kucing', '🐰 Kelinci', '🐟 Ikan'], ['sa', '🐄 Sapi', '🐥 Ayam', '🦆 Bebek'], ['ka', '🐸 Katak', '🐱 Kucing', '🐘 Gajah'], ['i', '🐟 Ikan', '🐰 Kelinci', '🐄 Sapi']] as [$s, $a, $b, $c]) $list[] = ["Cari hewan dengan bunyi awal $s", $s, $a, $b, $c];
    if ($l === 9) foreach (['🍎' => 'apel', '🍊' => 'jeruk', '🍓' => 'stroberi'] as $pic => $fruit) {
        $n = random_int(1, 5);
        $list[] = ["Masukkan $n $fruit", $pic, "$n"];
    }
    shuffle($list);
    $questions = [];
    $keys = [];
    foreach (array_slice($list, 0, 5) as $q) {
        $keys[] = $q[2];
        $opts = array_slice($q, 2);
        shuffle($opts);
        $questions[] = [$q[0], $q[1], $l === 9 ? [] : $opts];
    }
    $cards = ['🍎 Apel', 'A', '🐄 Sapi', 'S', '🐰 Kelinci', 'K'];
    shuffle($cards);
    $token = bin2hex(random_bytes(10));
    $_SESSION['run'] = compact('l', 'keys', 'token', 'cards') + ['start' => time(), 'i' => 0, 'score' => 0, 'found' => []];
    send(compact('questions', 'cards', 'token'));
}
check($op === 'answer');
$r = &$_SESSION['run'];
check($r && $r['token'] === $x['token'], 'Sesi berubah. Buka kembali permainan dari peta.');
$l = $r['l'];
$i = $r['i'];
if ($l === 8) {
    [$a, $b] = $x['answer'];
    check($a !== $b && isset($r['cards'][$a], $r['cards'][$b]) && !array_intersect([$a, $b], $r['found']));
    $letter = fn($s) => strlen($s) === 1 ? $s : explode(' ', $s)[1][0];
    $ok = $letter($r['cards'][$a]) === $letter($r['cards'][$b]);
    if ($ok) array_push($r['found'], $a, $b);
    $total = 3;
} else {
    check($i === $x['index']);
    $ok = $r['keys'][$i] === $x['answer'];
    $total = count($r['keys']);
}
$correct = $r['keys'][$i] ?? '';
if ($ok) $r['score']++;
if ($ok || $l < 7) $r['i']++;
$score = $r['score'];
$result = $r['i'] === $total ? finish($l, $score) : null;
send(compact('ok', 'score', 'result', 'correct'));
