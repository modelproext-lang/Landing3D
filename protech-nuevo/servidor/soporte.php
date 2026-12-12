<?php
/**
 * Solicitudes de soporte técnico del sitio (Centro de descargas) -> correo a soporte@protechmexico.com
 * Responde JSON {ok, folio}. Sin credenciales: usa mail() del servidor (SiteGround).
 */
header('X-Robots-Tag: noindex');
const PT_SOPORTE_PARA = 'soporte@protechmexico.com';
const PT_SOPORTE_DE   = 'no-reply@protechmexico.com';   // debe ser una cuenta del dominio para que no caiga en spam

function out($ok, $err = '', $extra = []) {
    $json = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;
    if (!$json) { header('Location: /descarga/' . ($ok ? '?soporte=1' : '') . '#soporte-tecnico', true, 303); exit; }
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($ok ? ['ok' => true] + $extra : ['ok' => false, 'error' => $err]);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); out(false, 'method'); }
function f($k, $max = 200) {
    $v = isset($_POST[$k]) ? trim((string) $_POST[$k]) : '';
    return mb_substr(strip_tags(str_replace("\0", '', $v)), 0, $max);
}
function linea($v) { return str_replace(["\r", "\n"], ' ', $v); }

// Anti-spam: campo trampa, tiempo mínimo de llenado y máximo 5 solicitudes por hora por IP
if (f('website') !== '') out(true, '', ['folio' => '']);
$t0 = (int) f('t0', 20);
if ($t0 > 0 && (microtime(true) * 1000 - $t0) < 4000) out(true, '', ['folio' => '']);
$ipf = sys_get_temp_dir() . '/pt-soporte-' . md5($_SERVER['REMOTE_ADDR'] ?? '') . '.txt';
$hits = array_filter(array_map('intval', is_file($ipf) ? file($ipf) : []), function ($t) { return $t > time() - 3600; });
if (count($hits) >= 5) { http_response_code(429); out(false, 'limit'); }

require __DIR__ . '/validar.php';
$S = [
    'nombre'   => linea(f('nombre', 80)),
    'empresa'  => linea(f('empresa', 120)),
    'correo'   => linea(f('correo', 120)),
    'telefono' => pt_tel_digitos(f('whatsapp', 20)),
    'producto' => linea(f('producto', 40)),
    'tipo'     => linea(f('tipo_sol', 60)),
    'mensaje'  => f('mensaje', 2000),
];
$PROD = ['ZWCAD', 'ZW3D', 'Network License Manager', 'Otro'];
$TIPO = ['Activación o licencia', 'Instalación', 'Error o falla del programa', 'Cambio de equipo o reinstalación', 'Licencia de red', 'Otro'];
if (!pt_nombre_ok($S['nombre']) || mb_strlen($S['empresa']) < 2 || !pt_correo_ok($S['correo']) || !pt_tel_ok($S['telefono'])
    || !in_array($S['producto'], $PROD, true) || !in_array($S['tipo'], $TIPO, true) || mb_strlen(trim($S['mensaje'])) < 15) {
    http_response_code(422); out(false, 'invalid');
}

$folio = 'PT-' . date('ymd') . '-' . strtoupper(substr(bin2hex(random_bytes(3)), 0, 4));
$tel = substr($S['telefono'], 0, 3) . ' ' . substr($S['telefono'], 3, 3) . ' ' . substr($S['telefono'], 6);
$body = "Nueva solicitud de soporte desde protechmexico.com/descarga\n\n"
      . "Folio: $folio\nFecha: " . date('d/m/Y H:i') . "\n\n"
      . "Nombre: {$S['nombre']}\nEmpresa: {$S['empresa']}\nCorreo: {$S['correo']}\nTeléfono / WhatsApp: +52 $tel\n"
      . "WhatsApp directo: https://wa.me/52{$S['telefono']}\n\n"
      . "Producto: {$S['producto']}\nTipo de solicitud: {$S['tipo']}\n\nDescripción:\n{$S['mensaje']}\n";
$asunto = "[$folio] Soporte {$S['producto']} · {$S['tipo']} · " . ($S['empresa'] ?: $S['nombre']);
$h = "From: Sitio ProTech <" . PT_SOPORTE_DE . ">\r\nReply-To: {$S['nombre']} <{$S['correo']}>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$ok = @mail(PT_SOPORTE_PARA, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $body, $h, '-f' . PT_SOPORTE_DE);
if (!$ok) { error_log('[sitio-protech] soporte: mail() falló ' . $folio); http_response_code(500); out(false, 'mail'); }

$hits[] = time(); @file_put_contents($ipf, implode("\n", $hits));
out(true, '', ['folio' => $folio]);
