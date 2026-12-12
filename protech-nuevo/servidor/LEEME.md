# Formulario de cotización del sitio (2 pasos, BANT) → Odoo

Los formularios del Inicio (#cotizar) y de Contacto envían a `/cotizacion.php`.

- **Paso 1:** nombre, empresa, WhatsApp, correo, producto, estado y licencias. Crea el lead en Odoo.
- **Paso 2 (opcional):** software actual, quién decide, cuándo empieza y forma de compra. Actualiza el mismo lead y le pone prioridad (★★★ caliente).

Es la misma lógica que la landing de diciembre. Cambian estas etiquetas: "Sitio web" + "ZWCAD" o "ZW3D", fuente "protechmexico.com" y campaña "Sitio web protechmexico.com".

## Instalar en SiteGround
1. Sube `cotizacion.php` a la raíz de `public_html` del sitio principal, junto a `wp-config.php`. WordPress no lo toca.
2. Copia el archivo de credenciales de Odoo de la landing como `odoo-config.php` **una carpeta arriba de public_html** del sitio principal. Debe quedar fuera de la web y nunca en el repositorio. Si ya existe ahí, no hagas nada.
3. Opcional: para mandar también a la hoja de cálculo, pon `config-hoja.php` en la misma carpeta.
4. Haz una prueba real desde el Inicio. Revisa que el lead aparezca en Odoo con sus etiquetas y que el paso 2 le agregue la calificación.

Si Odoo falla, el lead llega por correo a `fallback_email` (configurado en `odoo-config.php`).

## Vista previa
En `vista-previa.html` el formulario corre en modo demostración: no envía nada, solo muestra los pasos.
