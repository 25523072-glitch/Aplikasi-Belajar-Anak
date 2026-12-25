<?php
$db = new PDO(getenv('TK_DSN') ?: 'sqlite:' . __DIR__ . '/storage/taman.db', getenv('TK_USER') ?: null, getenv('TK_PASS') ?: null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
function sql($s, ...$args)
{
    global $db;
    $q = $db->prepare($s);
    $q->execute($args);
    return $q;
}
$idType = $db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY';
sql("CREATE TABLE IF NOT EXISTS users(id $idType, login VARCHAR(190) UNIQUE, secret VARCHAR(255), parent INT, avatar INT)");
sql("CREATE TABLE IF NOT EXISTS attempts(id $idType, child INT, level_no INT, points INT, duration INT, played DATETIME)");
sql("CREATE TABLE IF NOT EXISTS edits(item VARCHAR(80) PRIMARY KEY, body TEXT)");
sql("CREATE TABLE IF NOT EXISTS failures(ip VARCHAR(64), stamp BIGINT)");
sql("CREATE TABLE IF NOT EXISTS administrators(id INT PRIMARY KEY, secret VARCHAR(255), version_no INT)");

sql("CREATE TABLE IF NOT EXISTS account_access(user_id INT PRIMARY KEY, disabled INT NOT NULL, stamp VARCHAR(32) NOT NULL)");
sql("CREATE TABLE IF NOT EXISTS recovery_codes(account_id INT PRIMARY KEY, digest VARCHAR(64) NOT NULL, expires INT NOT NULL)");
function issueCode($id, $hash)
{
    $code = bin2hex(random_bytes(8));
    sql("REPLACE INTO recovery_codes VALUES(?,?,?)", $id, hash('sha256', $hash . $code), time() + 900);
    return $code;
}
function availableLogin($login, $except = 0)
{
    $alias = explode('@', $login)[0];
    check($alias !== 'admin', 'Nama admin khusus untuk pengelola.');
    check(!sql('SELECT id FROM users WHERE id<>? AND (login=? OR login=? OR substr(login,1,?)=?)', $except, $login, $alias, strlen($alias) + 1, $alias . '@')->fetch(), 'Nama atau email sudah digunakan.');
}
