<?php
/**
 * Validación común de los formularios del sitio (cotizacion.php y soporte.php).
 * Mismas reglas que site.js: si alguien salta el JavaScript, aquí se frena la basura.
 */
function pt_tel_digitos($v) {
    $d = preg_replace('/\D/', '', (string) $v);
    if (strlen($d) === 13 && strpos($d, '521') === 0) $d = substr($d, 3);
    elseif (strlen($d) === 12 && strpos($d, '52') === 0) $d = substr($d, 2);
    return $d;
}
/** Número mexicano de 10 dígitos que no sea relleno (5555555555, 1234567890, 4420000000, 1212121212...). */
function pt_tel_ok($d) {
    if (!preg_match('/^[2-9]\d{9}$/', $d)) return false;
    if (preg_match('/(\d)\1{5}/', $d)) return false;
    if (preg_match('/^(\d\d)\1{4}$/', $d) || preg_match('/^(\d{5})\1$/', $d) || count(array_unique(str_split($d))) < 4) return false;
    for ($i = 0; $i <= 3; $i++) {
        $c = substr($d, $i, 7);
        if (strpos('01234567890123', $c) !== false || strpos('98765432109876', $c) !== false) return false;
    }
    return true;
}
function pt_nombre_ok($v) {
    $v = trim($v);
    if (!preg_match("/^[\p{L}.'\- ]{5,}$/u", $v) || preg_match('/(.)\1\1/iu', $v)) return false;
    if (preg_match('/^(test|prueba|asdf|qwer|xxx|aaa|abc|na|no|nada|ninguno|hola|demo)/iu', $v)) return false;
    $palabras = array_filter(preg_split('/\s+/', $v), function ($w) { return mb_strlen(preg_replace('/[^\p{L}]/u', '', $w)) >= 2; });
    return count($palabras) >= 2;
}
function pt_correo_ok($v) {
    $v = trim($v);
    if (!filter_var($v, FILTER_VALIDATE_EMAIL)) return false;
    if (preg_match('/@(mailinator|yopmail|guerrillamail|sharklasers|10minutemail|tempmail|temp-mail|trashmail|getnada|dispostable|maildrop|fakeinbox|throwawaymail|mintemail|emailondeck|example|test)\./i', $v)) return false;
    return !preg_match('/^(test|prueba|asdf|qwer|xxx|aaa|abc|correo|email|mail)@/i', $v);
}
