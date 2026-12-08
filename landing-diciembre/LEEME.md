# Landing Oferta de Fin de Año ZWCAD (ofertas.protechmexico.com)

Página independiente, sin menú. Estilo tomado de `protech-nuevo/src/base.css` (no se modificó).

## Archivos
- `index.html` — la landing.
- `assets/landing.css`, `assets/landing.js` — estilos y lógica (precios, selector individual/red, formulario, cuenta regresiva).
- `assets/tracking.js` — carga Meta Pixel y GA4 solo si hay IDs.
- `enviar.php` — recibe el formulario y lo manda por correo al alias de Odoo CRM.
- `gracias.html` — página de respaldo si el navegador no tiene JavaScript.
- `img/` — imágenes copiadas de `protech-nuevo/img/`.

## Antes de publicar (pendientes)
1. `index.html` y `gracias.html`: llenar `metaPixelId` y `ga4Id` en `window.PT_CONFIG`.
2. `enviar.php`: poner el alias de Odoo en `ODOO_ALIAS` y un buzón real de protechmexico.com en `FROM_EMAIL`.
3. Subir el contenido de esta carpeta a la raíz del subdominio en SiteGround.
4. Hacer un envío de prueba y confirmar que se crea la oportunidad en Odoo.

## Eventos que se miden
- Formulario enviado: Meta `Lead`, GA4 `generate_lead`.
- Clic en WhatsApp: Meta `Contact`, GA4 `contact_whatsapp`. Teléfono/correo: `contact_phone` / `contact_email`.
- Clic en una edición: Meta `ViewContent`, GA4 `select_item`.
- Los UTM, fbclid y gclid viajan en el correo al CRM.

## Fechas
La cuenta regresiva termina el 18-dic-2026 23:59 (hora del centro de México) y cambia el aviso a "La oferta terminó".
