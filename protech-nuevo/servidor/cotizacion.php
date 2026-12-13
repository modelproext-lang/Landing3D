<?php
/**
 * Recibe el formulario de cotización del sitio protechmexico.com (paso 1 y paso 2 BANT)
 * y crea el lead en Odoo CRM por API (JSON-RPC),
 * con cada dato en su campo. Si Odoo falla, manda el lead por correo para no perderlo.
 *
 * Credenciales: NO van en este archivo ni en el repositorio.
 * Usa el mismo odoo-config.php de la landing: cópialo una carpeta arriba de public_html
 * del sitio principal (fuera de la web). Ver servidor/LEEME.md.
 */
header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

$cfgFile = is_file(__DIR__ . '/../odoo-config.php') ? __DIR__ . '/../odoo-config.php' : __DIR__ . '/../odoo-config-sitio.php';
$CFG = is_file($cfgFile) ? (require $cfgFile) : [];
// Hoja de cálculo: sheets_url y sheets_token pueden ir en config-hoja.php (también solo en el servidor)
if (is_file(__DIR__ . '/../config-hoja.php')) $CFG = array_merge($CFG, (array) (require __DIR__ . '/../config-hoja.php'));
// Valores propios del sitio (no los de la campaña de la landing)
$CFG['tag'] = 'Sitio web'; $CFG['campaign'] = 'Sitio web protechmexico.com';

function out($ok, $err = '', $extra = []) {
    $wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;
    if (!$wantsJson) { // envío sin JavaScript
        header('Content-Type: text/html; charset=utf-8');
        header('Location: ' . ($ok ? '/contact-us/?enviado=1' : '/contact-us/'), true, 303);
        $body = '';
    } else {
        $body = json_encode($ok ? ['ok' => true] + $extra : ['ok' => false, 'error' => $err]);
    }
    if (empty($GLOBALS['PT_DESPUES'])) { echo $body; exit; }
    // Respondemos YA y el trabajo lento (Odoo y la hoja) sigue en segundo plano: la persona no espera
    ignore_user_abort(true); set_time_limit(120);
    header('Connection: close'); header('Content-Length: ' . strlen($body));
    echo $body;
    if (function_exists('fastcgi_finish_request')) fastcgi_finish_request();
    else { while (ob_get_level() > 0) ob_end_flush(); flush(); }
    foreach ($GLOBALS['PT_DESPUES'] as $fn) { try { $fn(); } catch (Throwable $e) { error_log('[sitio-protech] despues: ' . $e->getMessage()); } }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); out(false, 'method'); }

function f($k, $max = 200) {
    $v = isset($_POST[$k]) ? trim((string)$_POST[$k]) : '';
    $v = str_replace(["\r", "\n", "\0"], ' ', $v);
    return mb_substr(strip_tags($v), 0, $max);
}

// Paso 2 (calificación): actualiza el MISMO lead en Odoo y la misma fila de la hoja
if (f('paso', 2) === '2') { calificar($CFG); }

// Anti-spam: campo trampa y tiempo mínimo de llenado (3 s)
if (f('website') !== '') out(true);
$t0 = (int) f('t0', 20);
if ($t0 > 0 && (microtime(true) * 1000 - $t0) < 3000) out(true);

$L = [
    'nombre'    => f('nombre', 80),
    'empresa'   => f('empresa', 120),
    'whatsapp'  => f('whatsapp', 20),
    'correo'    => f('correo', 120),
    'licencias' => f('licencias', 10),
    'edicion'   => f('producto', 80),
    'modalidad' => f('modalidad', 40),
    'interes'   => f('interes', 400),
    'calculo'   => f('calculo', 600),
    'origen'    => f('origen', 120),
    'tipo'      => in_array(f('tipo', 20), ['descarga', 'evaluacion', 'partner'], true) ? f('tipo', 20) : 'cotizacion',
    'estado'    => strtoupper(f('estado', 3)),
    'estado_ip' => f('estado_ip', 60),
];
$ESTADOS = ['AGU' => 'Aguascalientes', 'BCN' => 'Baja California', 'BCS' => 'Baja California Sur', 'CAM' => 'Campeche', 'CHP' => 'Chiapas',
    'CHH' => 'Chihuahua', 'CMX' => 'Ciudad de México', 'COA' => 'Coahuila', 'COL' => 'Colima', 'DUR' => 'Durango', 'MEX' => 'Estado de México',
    'GUA' => 'Guanajuato', 'GRO' => 'Guerrero', 'HID' => 'Hidalgo', 'JAL' => 'Jalisco', 'MIC' => 'Michoacán', 'MOR' => 'Morelos', 'NAY' => 'Nayarit',
    'NLE' => 'Nuevo León', 'OAX' => 'Oaxaca', 'PUE' => 'Puebla', 'QUE' => 'Querétaro', 'ROO' => 'Quintana Roo', 'SLP' => 'San Luis Potosí',
    'SIN' => 'Sinaloa', 'SON' => 'Sonora', 'TAB' => 'Tabasco', 'TAM' => 'Tamaulipas', 'TLA' => 'Tlaxcala', 'VER' => 'Veracruz', 'YUC' => 'Yucatán', 'ZAC' => 'Zacatecas'];
$L['estado_nombre'] = $ESTADOS[$L['estado']] ?? '';
if ($L['estado_nombre'] === '') $L['estado'] = '';
require __DIR__ . '/validar.php';
$digits = pt_tel_digitos($L['whatsapp']);
$telOk = pt_tel_ok($digits);
if (!pt_nombre_ok($L['nombre']) || !$telOk || !pt_correo_ok($L['correo'])
    || mb_strlen($L['empresa']) < 2 || $L['estado'] === ''
    || ($L['tipo'] === 'evaluacion' && mb_strlen($L['interes']) < 10)
    || ($L['tipo'] === 'partner' && stripos($L['edicion'], 'Programa de Partners') !== 0)
    || ($L['tipo'] === 'cotizacion' && !in_array($L['licencias'], ['1', '2-5', '6+'], true))) {
    http_response_code(422); out(false, 'invalid');
}

// Captcha Cloudflare Turnstile (solo si hay secret en config)
if (!empty($CFG['turnstile_secret'])) {
    $ctx = stream_context_create(['http' => [
        'method' => 'POST', 'timeout' => 8,
        'header' => 'Content-Type: application/x-www-form-urlencoded',
        'content' => http_build_query([
            'secret' => $CFG['turnstile_secret'],
            'response' => f('cf-turnstile-response', 2048),
            'remoteip' => $_SERVER['REMOTE_ADDR'] ?? '',
        ]),
    ]]);
    $ts = json_decode((string) @file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx), true);
    if (empty($ts['success'])) { http_response_code(422); out(false, 'captcha'); }
}
$phone = strlen($digits) === 10 ? '+52 ' . $digits : '+' . $digits;

$utm = [];
foreach (['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'] as $k) {
    $v = f($k, 200); if ($v !== '') $utm[$k] = $v;
}

/* ---------------- Odoo JSON-RPC ---------------- */
function odoo_call($url, $service, $method, $args) {
    $payload = json_encode(['jsonrpc' => '2.0', 'method' => 'call', 'id' => mt_rand(1, 1e9),
        'params' => ['service' => $service, 'method' => $method, 'args' => $args]]);
    $ch = curl_init(rtrim($url, '/') . '/jsonrpc');
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_TIMEOUT => 15, CURLOPT_CONNECTTIMEOUT => 8]);
    $raw = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    $res = json_decode((string)$raw, true);
    if ($code !== 200 || !is_array($res) || isset($res['error'])) {
        throw new Exception('odoo: ' . ($res['error']['data']['message'] ?? $res['error']['message'] ?? "HTTP $code"));
    }
    return $res['result'];
}
function odoo_kw($c, $uid, $model, $method, $args, $kw = []) {
    return odoo_call($c['url'], 'object', 'execute_kw', [$c['db'], $uid, $c['api_key'], $model, $method, $args, (object)$kw]);
}
/** Busca un registro por nombre y lo crea si no existe (utm.source, utm.medium, utm.campaign, crm.tag). */
function odoo_ref($c, $uid, $model, $name) {
    try {
        // =ilike: "facebook" encuentra "Facebook" y no se duplican fuentes ni campañas
        $ids = odoo_kw($c, $uid, $model, 'search', [[['name', '=ilike', $name]]], ['limit' => 1]);
        if ($ids) return $ids[0];
        // utm.campaign guarda el nombre en "title" (Odoo 16+); los demás modelos en "name"
        $vals = $model === 'utm.campaign' ? ['name' => $name, 'title' => $name] : ['name' => $name];
        return odoo_kw($c, $uid, $model, 'create', [$vals]);
    } catch (Exception $e) {
        error_log('[sitio-protech] ' . $model . ': ' . $e->getMessage());
        return false;   // si falla una etiqueta o campaña, el lead se crea igual
    }
}

function crear_en_odoo($c, $L, $phone, $utm) {
    $uid = odoo_call($c['url'], 'common', 'authenticate', [$c['db'], $c['login'], $c['api_key'], (object)[]]);
    if (!$uid) throw new Exception('odoo: autenticación');

    $esLT = false; $esPE = false;
    $familia = stripos($L['edicion'], 'ZW3D') !== false ? 'ZW3D' : (stripos($L['edicion'], 'ZWCAD') !== false ? 'ZWCAD' : '');
    $anuncio = $utm['utm_content'] ?? '';   // en Meta: nombre del conjunto de anuncios (estado)
    $esDL = $L['tipo'] === 'descarga'; $esEV = $L['tipo'] === 'evaluacion'; $esPT = $L['tipo'] === 'partner';
    $titulo = ($esPT ? '[Partner] ' : '') . ($esDL ? '[Descarga] ' : '') . ($esEV ? '[Evaluación especial] ' : '') . ($esPE ? '[Plan especial] ' : '') . ($esLT ? '[Usuario AutoCAD LT] ' : '') . ($L['empresa'] ?: $L['nombre']) . ' · ' . ($L['edicion'] ?: 'Cotización')
            . ($anuncio !== '' ? ' (Anuncio: ' . $anuncio . ')' : ' (Sitio web)');
    $nota = '<p><b>Formulario del sitio protechmexico.com</b></p><ul>'
          . '<li>Le interesa: ' . htmlspecialchars($L['edicion'] ?: 'No eligió') . '</li>'
          . '<li>Licencias: ' . htmlspecialchars($L['licencias'] ?: 'No indicó') . '</li>'
          . '<li>Estado: ' . htmlspecialchars($L['estado_nombre'] ?: 'No indicó')
          . ($L['estado_ip'] !== '' ? ($L['estado_ip'] === $L['estado_nombre'] ? ' (preseleccionado por el anuncio)' : ' (el anuncio era de ' . htmlspecialchars($L['estado_ip']) . ')') : '') . '</li>'
          . ($L['interes'] !== '' ? '<li><b>Interés: ' . htmlspecialchars($L['interes']) . '</b></li>' : '')
          . '<li>Botón de origen: ' . htmlspecialchars($L['origen'] ?: 'Directo al formulario') . '</li>'
          . ($L['calculo'] !== '' ? '<li>Calculadora de ahorro: ' . htmlspecialchars($L['calculo']) . '</li>' : '')
          . '<li>WhatsApp: ' . htmlspecialchars($L['whatsapp']) . '</li></ul>';
    $etq = ['utm_source' => 'Fuente', 'utm_medium' => 'Medio', 'utm_campaign' => 'Campaña', 'utm_content' => 'Conjunto de anuncios / estado',
            'utm_term' => 'Anuncio', 'fbclid' => 'fbclid', 'gclid' => 'gclid'];
    $nota .= '<p><b>Origen del lead</b></p><ul>';
    if ($utm) foreach ($utm as $k => $v) $nota .= '<li>' . ($etq[$k] ?? $k) . ': ' . htmlspecialchars($v) . '</li>';
    else $nota .= '<li>Visita directa (sin parámetros de anuncio)</li>';
    $nota .= '</ul>';

    $vals = [
        'name'         => $titulo,
        'type'         => 'lead', // siempre entra como Lead/Iniciativa: ProTech lo revisa y lo convierte a mano
        'contact_name' => $L['nombre'],
        'partner_name' => $L['empresa'] !== '' ? $L['empresa'] : false,
        'email_from'   => $L['correo'],
        'phone'        => $phone,
        'description'  => $nota,
    ];
    if (!empty($c['team_id'])) $vals['team_id'] = (int)$c['team_id'];
    // País México: al convertir el lead, la empresa y el contacto que crea Odoo quedan con país (como las oportunidades ganadas)
    try { $mx = odoo_kw($c, $uid, 'res.country', 'search', [[['code', '=', 'MX']]], ['limit' => 1]); if ($mx) $vals['country_id'] = $mx[0]; } catch (Exception $e) {}
    // Estado (campo nativo de Odoo): se agrupa por él en reportes y pasa al contacto al convertir
    if ($L['estado'] !== '' && !empty($vals['country_id'])) {
        try { $st = odoo_kw($c, $uid, 'res.country.state', 'search', [[['country_id', '=', $vals['country_id']], ['code', '=', $L['estado']]]], ['limit' => 1]); if ($st) $vals['state_id'] = $st[0]; } catch (Exception $e) {}
    }
    $vals['user_id'] = !empty($c['user_id']) ? (int)$c['user_id'] : false;   // sin vendedor: ProTech lo asigna al revisar

    // Campaña, medio y fuente: se ven en los reportes de Odoo
    $camp = $utm['utm_campaign'] ?? ($c['campaign'] ?? 'Sitio web protechmexico.com');
    $vals['campaign_id'] = odoo_ref($c, $uid, 'utm.campaign', $camp);
    $vals['source_id']   = odoo_ref($c, $uid, 'utm.source', $utm['utm_source'] ?? 'protechmexico.com');
    if (!empty($utm['utm_medium'])) $vals['medium_id'] = odoo_ref($c, $uid, 'utm.medium', $utm['utm_medium']);
    foreach (['campaign_id', 'source_id', 'medium_id'] as $k) if (isset($vals[$k]) && !$vals[$k]) unset($vals[$k]);
    $tags = $familia !== '' ? [odoo_ref($c, $uid, 'crm.tag', $familia)] : [];
    if (!empty($c['tag'])) $tags[] = odoo_ref($c, $uid, 'crm.tag', $c['tag']);
    if ($esDL) $tags[] = odoo_ref($c, $uid, 'crm.tag', 'Descarga de prueba');
    if ($esEV) $tags[] = odoo_ref($c, $uid, 'crm.tag', 'Evaluación especial');
    if ($esPT) $tags[] = odoo_ref($c, $uid, 'crm.tag', 'Programa de Partners');
    if ($esLT) $tags[] = odoo_ref($c, $uid, 'crm.tag', $c['tag_lt'] ?? 'Usuario AutoCAD LT');
    if ($L['calculo'] !== '') $tags[] = odoo_ref($c, $uid, 'crm.tag', 'Calculadora de ahorro');
    if ($esPE) $tags[] = odoo_ref($c, $uid, 'crm.tag', $c['tag_pe'] ?? 'Plan especial');
    $vals['tag_ids'] = [[6, 0, array_values(array_unique(array_filter($tags)))]];

    return odoo_kw($c, $uid, 'crm.lead', 'create', [$vals]);
}

/** Copia el registro en la hoja de cálculo (webhook de Google Apps Script). Si falla, no afecta al lead. */
function enviar_a_hoja($c, $L, $utm, $odoo, $ref = '') {
    if (empty($c['sheets_url'])) return;
    $row = ['token' => $c['sheets_token'] ?? '', 'ref' => $ref, 'fecha' => date('c'), 'nombre' => $L['nombre'], 'empresa' => $L['empresa'],
        'whatsapp' => $L['whatsapp'], 'correo' => $L['correo'], 'estado' => $L['estado_nombre'], 'estado_ip' => $L['estado_ip'],
        'licencias' => $L['licencias'], 'edicion' => $L['edicion'], 'modalidad' => $L['modalidad'], 'interes' => $L['interes'],
        'origen' => $L['origen'], 'calculo' => $L['calculo'], 'odoo' => $odoo];
    foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as $k) $row[$k] = $utm[$k] ?? '';
    hoja_post($c, $row);
}
function hoja_post($c, $row) {
    if (empty($c['sheets_url'])) return;
    hoja_enviar($c, $row);   // ya corre en segundo plano (después de responder)
}
function hoja_enviar($c, $row) {
    $ch = curl_init($c['sheets_url']);
    curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($row), CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5]);
    if (curl_exec($ch) === false) error_log('[sitio-protech] hoja: ' . curl_error($ch));
    curl_close($ch);
}

function correo_respaldo($c, $L, $utm, $motivo) {
    $to = $c['fallback_email'] ?? ''; $from = $c['from_email'] ?? '';
    if ($to === '' || $from === '') return false;
    $body = "Lead del sitio protechmexico.com que NO entró a Odoo ($motivo). Captúralo a mano:\n\n";
    foreach ($L as $k => $v) $body .= ucfirst($k) . ': ' . ($v ?: '-') . "\n";
    foreach ($utm as $k => $v) $body .= "$k: $v\n";
    $h = "From: Sitio ProTech <$from>\r\nReply-To: {$L['correo']}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    return @mail($to, '=?UTF-8?B?' . base64_encode('Lead sitio web (respaldo) - ' . ($L['empresa'] ?: $L['nombre'])) . '?=', $body, $h, '-f' . $from);
}

/* ---------------- Paso 2: calificación ---------------- */
function firma($c, $ref) { return hash_hmac('sha256', $ref, ($c['api_key'] ?? '') . ($c['sheets_token'] ?? '') . 'pt-paso2'); }
// ref -> id del lead en Odoo (se guarda fuera de public_html, en la carpeta temporal del servidor)
function ref_file($ref) { $d = sys_get_temp_dir() . '/pt-sitio-refs'; if (!is_dir($d)) @mkdir($d, 0700, true); return $d . '/' . $ref . '.id'; }
function ref_guardar($ref, $id) { @file_put_contents(ref_file($ref), (string)(int)$id); }
function ref_esperar($ref, $seg = 40) {   // el paso 2 puede llegar antes de que Odoo termine de crear el lead
    $f = ref_file($ref); $fin = microtime(true) + $seg;
    do { clearstatcache(true, $f); if (is_file($f)) return (int) file_get_contents($f); usleep(500000); } while (microtime(true) < $fin);
    return 0;
}

function calificar($c) {
    $ref = preg_replace('/[^a-z0-9]/', '', f('ref', 20));
    if ($ref === '' || !hash_equals(firma($c, $ref), f('sig', 80))) { http_response_code(403); out(false, 'sig'); }
    $OP = [
        'cad'    => ['autocad' => 'AutoCAD', 'lt' => 'AutoCAD LT', 'cad3d' => 'SOLIDWORKS, Inventor u otro CAD 3D', 'otro' => 'Otro software CAD', 'nada' => 'Ninguno por el momento'],
        'decide' => ['yo' => 'Yo tomo la decisión', 'socio' => 'Mi socio o director', 'compras' => 'Compras o administración', 'varios' => 'Participamos varias personas', 'nose' => 'Aún no está definido'],
        'cuando' => ['ya' => 'Lo antes posible', '30dias' => 'Dentro de 30 días', '3meses' => 'En los próximos 3 meses', 'evaluando' => 'Solo estoy evaluando opciones'],
        'compra' => ['contado' => 'De contado', 'msi' => 'A meses sin intereses', 'opciones' => 'Me gustaría conocer las opciones'],
    ];
    $R = []; foreach ($OP as $k => $ops) { $v = f($k, 20); $R[$k] = isset($ops[$v]) ? $v : ''; }
    if (!array_filter($R)) out(true);   // no contestó nada: el lead queda como está
    // Prioridad (estrellas de Odoo): 3 = caliente
    $urgente = in_array($R['cuando'], ['ya', '30dias'], true);
    if (in_array($R['decide'], ['yo', 'socio'], true) && $urgente && in_array($R['compra'], ['contado', 'msi'], true)) $pri = 3;
    elseif ($urgente) $pri = 2;
    else $pri = 1;
    $txt = function ($k) use ($OP, $R) { return $R[$k] !== '' ? $OP[$k][$R[$k]] : 'Sin respuesta'; };

    $GLOBALS['PT_DESPUES'][] = function () use ($c, $ref, $R, $pri, $txt) {
    $id = ref_esperar($ref);
    if ($id > 0 && !empty($c['api_key'])) {
        try {
            $uid = odoo_call($c['url'], 'common', 'authenticate', [$c['db'], $c['login'], $c['api_key'], (object)[]]);
            $cur = odoo_kw($c, $uid, 'crm.lead', 'read', [[$id]], ['fields' => ['description']]);
            $nota = '<p><b>Calificación (paso 2) · ' . str_repeat('★', $pri) . str_repeat('☆', 3 - $pri) . '</b></p><ul>'
                  . '<li>Software actual: ' . htmlspecialchars($txt('cad')) . '</li>'
                  . '<li>Decisión de compra: ' . htmlspecialchars($txt('decide')) . '</li>'
                  . '<li>Cuándo quiere empezar: ' . htmlspecialchars($txt('cuando')) . '</li>'
                  . '<li>Opción de compra: ' . htmlspecialchars($txt('compra')) . '</li></ul>';
            $vals = ['priority' => (string)$pri, 'description' => ($cur[0]['description'] ?? '') . $nota];
            if ($R['cad'] === 'lt') { $t = odoo_ref($c, $uid, 'crm.tag', $c['tag_lt'] ?? 'Usuario AutoCAD LT'); if ($t) $vals['tag_ids'] = [[4, $t]]; }
            odoo_kw($c, $uid, 'crm.lead', 'write', [[$id], $vals]);
        } catch (Exception $e) { error_log('[sitio-protech] paso2: ' . $e->getMessage()); }
    }
    hoja_post($c, ['token' => $c['sheets_token'] ?? '', 'accion' => 'calificar', 'ref' => $ref, 'cad' => $txt('cad'),
        'decide' => $txt('decide'), 'cuando' => $txt('cuando'), 'compra' => $txt('compra'), 'prioridad' => str_repeat('★', $pri)]);
    };
    out(true);
}

$ref = 'r' . bin2hex(random_bytes(6));   // con letra al inicio para que la hoja no lo convierta en número
// Respondemos de inmediato (la persona pasa al paso 2) y creamos el lead en segundo plano
$GLOBALS['PT_DESPUES'][] = function () use ($CFG, $L, $phone, $utm, $ref) {
    $listo = !empty($CFG['url']) && !empty($CFG['db']) && !empty($CFG['login']) && !empty($CFG['api_key']);
    $id = 0; $estado = 'Odoo sin configurar';
    if ($listo) {
        try { $id = crear_en_odoo($CFG, $L, $phone, $utm); $estado = 'Lead ' . $id; }
        catch (Exception $e) { error_log('[sitio-protech] ' . $e->getMessage()); $estado = 'NO entró a Odoo'; }
    }
    ref_guardar($ref, $id);
    if (!$id) correo_respaldo($CFG, $L, $utm, $estado);
    enviar_a_hoja($CFG, $L, $utm, $estado, $ref);
};
out(true, '', ['ref' => $ref, 'sig' => firma($CFG, $ref)]);
