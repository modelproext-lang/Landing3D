<?php
/**
 * Copia este archivo como config.php (o como ../odoo-config.php, fuera de public_html, que es más seguro)
 * y llénalo EN EL SERVIDOR. Nunca subas config.php al repositorio.
 *
 * API key: en Odoo, tu avatar → Mis preferencias → Seguridad de la cuenta → Nueva clave API.
 * Usa un usuario con permisos de Ventas/CRM (de preferencia uno dedicado, ej. "Landing").
 */
return [
    'url'      => 'https://TU-EMPRESA.odoo.com',   // URL de tu Odoo, sin / al final
    'db'       => 'TU-EMPRESA',                    // nombre de la base de datos (en Odoo Online suele ser el subdominio)
    'login'    => 'usuario@protechmexico.com',     // correo del usuario de Odoo dueño de la API key
    'api_key'  => '',                              // clave API

    // Opcionales
    'team_id'   => 0,                              // ID del equipo de ventas (0 = el predeterminado)
    'user_id'   => 0,                              // ID del vendedor asignado (0 = sin asignar)
    'tag'       => 'Landing Fin de Año 2026',      // etiqueta que se agrega a la oportunidad
    'tag_lt'    => 'Usuario AutoCAD LT',           // etiqueta extra cuando el prospecto usa AutoCAD LT
    'tag_pe'    => 'Plan especial',                // etiqueta extra cuando pide planes especiales
    'campaign'  => 'Oferta Fin de Año ZWCAD 2026', // campaña si el anuncio no trae utm_campaign

    // Captcha Cloudflare Turnstile (gratis): dash.cloudflare.com → Turnstile → Add site.
    // La Site Key va en index.html (data-sitekey del div data-ts). La Secret Key va SOLO aquí.
    'turnstile_secret' => '',

    // Hoja de cálculo: URL del webhook de Google Apps Script (termina en /exec) y la clave que pusiste en el script
    'sheets_url'   => '',
    'sheets_token' => '',

    // Respaldo: si Odoo falla, el lead llega por correo para capturarlo a mano
    'fallback_email' => 'contacto@protechmexico.com',
    'from_email'     => 'ofertas@protechmexico.com', // debe ser un buzón real del dominio en SiteGround
];
