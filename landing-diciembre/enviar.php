<?php
/**
 * Recibe el formulario de la landing y lo envía por correo al alias de Odoo CRM.
 * Hosting: SiteGround (PHP con mail()).
 *
 * CONFIGURA ANTES DE PUBLICAR:
 *  - ODOO_ALIAS: alias de correo de Odoo que crea oportunidades (ej. ventas@tuempresa.odoo.com).
 *  - FROM_EMAIL: un buzón que EXISTA en protechmexico.com (SiteGround rechaza remitentes ajenos).
 */
const ODOO_ALIAS = 'PENDIENTE@protechmexico.com';  // PENDIENTE
const FROM_EMAIL = 'ofertas@protechmexico.com';    // PENDIENTE: confirmar que el buzón existe
const COPY_TO    = '';                             // opcional: copia a un vendedor, ej. 'contacto@protechmexico.com'

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

function out($ok, $err = '') {
    $wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;
    if (!$wantsJson) { // envío sin JavaScript
        header('Content-Type: text/html; charset=utf-8');
        header('Location: ' . ($ok ? 'gracias.html' : 'index.html#cotizar'), true, 303);
        exit;
    }
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'error' => $err]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); out(false, 'method'); }

function f($k, $max = 200) {
    $v = isset($_POST[$k]) ? trim((string)$_POST[$k]) : '';
    $v = str_replace(["\r", "\n", "\0"], ' ', $v);
    return mb_substr(strip_tags($v), 0, $max);
}

// Anti-spam: campo trampa y tiempo mínimo de llenado (3 s)
if (f('website') !== '') out(true);
$t0 = (int) f('t0', 20);
if ($t0 > 0 && (microtime(true) * 1000 - $t0) < 3000) out(true);

$nombre   = f('nombre', 80);
$empresa  = f('empresa', 120);
$whatsapp = f('whatsapp', 20);
$correo   = f('correo', 120);
$lic      = f('licencias', 10);
$edicion  = f('edicion', 60);
$modal    = f('modalidad', 30);

$digits = preg_replace('/\D/', '', $whatsapp);
if ($nombre === '' || $empresa === '' || strlen($digits) < 10 || !filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422); out(false, 'invalid');
}
if (strpos(ODOO_ALIAS, 'PENDIENTE') === 0) { http_response_code(503); out(false, 'not_configured'); }

$utm = [];
foreach (['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'] as $k) {
    $v = f($k, 200); if ($v !== '') $utm[] = "$k: $v";
}

$subject = 'Oferta Fin de Año ZWCAD - ' . $empresa . ' - ' . $nombre;
$body = "Nuevo lead de ofertas.protechmexico.com (Oferta de Fin de Año ZWCAD 2026)\n\n"
      . "Nombre: $nombre\n"
      . "Empresa: $empresa\n"
      . "WhatsApp: $whatsapp\n"
      . "Correo: $correo\n"
      . "Licencias: " . ($lic ?: 'No indicó') . "\n"
      . "Edición: " . ($edicion ?: 'No eligió') . "\n"
      . "Modalidad: " . ($modal ?: 'No eligió') . "\n\n"
      . "Origen:\n" . ($utm ? implode("\n", $utm) : 'Directo / sin UTM') . "\n"
      . "Fecha: " . date('Y-m-d H:i') . " (hora del servidor)\n";

$encSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$fromName   = '=?UTF-8?B?' . base64_encode('Ofertas ProTech') . '?=';
$headers  = "From: $fromName <" . FROM_EMAIL . ">\r\n";
$headers .= "Reply-To: " . $correo . "\r\n";
$headers .= "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
if (COPY_TO !== '') $headers .= "Cc: " . COPY_TO . "\r\n";

$ok = @mail(ODOO_ALIAS, $encSubject, $body, $headers, '-f' . FROM_EMAIL);
if (!$ok) { http_response_code(500); out(false, 'mail'); }
out(true);
