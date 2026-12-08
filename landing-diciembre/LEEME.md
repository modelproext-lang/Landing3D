# Landing Oferta de Fin de Año ZWCAD (ofertas.protechmexico.com)

Página independiente, sin menú. Estilo tomado de `protech-nuevo/src/base.css` (no se modificó).

## Archivos
- `index.html` — la landing.
- `assets/landing.css`, `assets/landing.js` — estilos y lógica (precios, selector individual/red, formulario, cuenta regresiva).
- `assets/tracking.js` — carga Meta Pixel y GA4 solo si hay IDs.
- `enviar.php` — recibe el formulario y crea la oportunidad en Odoo CRM por API (cada dato en su campo). Si Odoo falla, manda el lead por correo de respaldo.
- `config.example.php` — plantilla de credenciales de Odoo. El `config.php` real NO va al repo (.gitignore) y `.htaccess` bloquea su acceso.
- `gracias.html` — página de respaldo si el navegador no tiene JavaScript.
- `img/` — imágenes copiadas de `protech-nuevo/img/`.

## Antes de publicar (pendientes)
1. `index.html` y `gracias.html`: llenar `metaPixelId` y `ga4Id` en `window.PT_CONFIG`.
2. En SiteGround: copiar `config.example.php` como `../odoo-config.php` (fuera de public_html) o `config.php`, y llenar URL, base de datos, usuario y API key de Odoo, más el correo de respaldo.
3. Subir el contenido de esta carpeta a la raíz del subdominio en SiteGround.
4. Hacer un envío de prueba y confirmar que se crea la oportunidad en Odoo con nombre, empresa, correo, teléfono, campaña, fuente, medio y etiqueta.

## Eventos que se miden
- Formulario enviado: Meta `Lead`, GA4 `generate_lead`.
- Clic en WhatsApp: Meta `Contact`, GA4 `contact_whatsapp`. Teléfono/correo: `contact_phone` / `contact_email`.
- Clic en una edición: Meta `ViewContent`, GA4 `select_item`.
- Los UTM llegan a Odoo como Campaña / Fuente / Medio de la oportunidad; fbclid y gclid quedan en la nota.

## Fechas
La cuenta regresiva termina el 18-dic-2026 23:59 (hora del centro de México) y cambia el aviso a "La oferta terminó".
