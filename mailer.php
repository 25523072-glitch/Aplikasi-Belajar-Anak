<?php
function mailSettings()
{
    $path = __DIR__ . '/storage/mail.json';
    $local = is_file($path) ? json_decode(file_get_contents($path), true) : [];
    return [
        'from' => getenv('TK_MAIL_FROM') ?: ($local['from'] ?? ''),
        'admin' => getenv('TK_ADMIN_EMAIL') ?: ($local['admin'] ?? ''),
        'password' => getenv('TK_MAIL_PASSWORD') ?: ($local['password'] ?? '')
    ];
}
function deliverCode($settings, $to, $code, $child)
{
    $from = $settings['from'];
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) return false;
    $kind = $child ? 'PIN anak' : 'kata sandi';
    $lines = [
        "From: TamanKata <$from>",
        "To: <$to>",
        "Date: " . date(DATE_RFC2822),
        "Subject: Pemulihan $kind TamanKata",
        "MIME-Version: 1.0",
        "Content-Type: text/plain; charset=UTF-8",
        "",
        "Halo,",
        "",
        "Kode untuk mengganti $kind di TamanKata:",
        "",
        $code,
        "",
        "Masukkan di halaman Pulihkan akun dalam 15 menit. Kode hanya dapat dipakai sekali.",
        "Jangan berikan kode kepada siapa pun. Jika Anda tidak meminta kode ini, abaikan email ini.",
        ""
    ];
    $stream = fopen('php://memory', 'r+');
    $length = fwrite($stream, implode("\r\n", $lines));
    rewind($stream);
    $smtp = curl_init(getenv('TK_SMTP_URL') ?: 'smtps://smtp.gmail.com:465');
    curl_setopt_array($smtp, [
        CURLOPT_PROTOCOLS => CURLPROTO_SMTPS,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_USERNAME => $from,
        CURLOPT_PASSWORD => $settings['password'],
        CURLOPT_MAIL_FROM => "<$from>",
        CURLOPT_MAIL_RCPT => ["<$to>"],
        CURLOPT_UPLOAD => true,
        CURLOPT_READFUNCTION => function ($ch, $fd, $size) use ($stream) {
            return fread($stream, $size);
        },
        CURLOPT_INFILESIZE => $length,
        CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_RETURNTRANSFER => true
    ]);
    if (getenv('TK_SMTP_CA')) curl_setopt($smtp, CURLOPT_CAINFO, getenv('TK_SMTP_CA'));
    $ok = curl_exec($smtp) !== false && curl_getinfo($smtp, CURLINFO_RESPONSE_CODE) === 250;
    if (!$ok) error_log('TamanKata SMTP error ' . curl_errno($smtp) . ' / ' . curl_getinfo($smtp, CURLINFO_RESPONSE_CODE));
    fclose($stream);
    return $ok;
}
