# Formulario de cotización del sitio (2 pasos, BANT) → Odoo

Los formularios del Inicio (#cotizar) y de Contacto envían a `/cotizacion.php`.

- **Paso 1:** nombre, empresa, WhatsApp, correo, producto, estado y licencias. Crea el lead en Odoo.
- **Paso 2 (obligatorio):** software actual, quién decide, cuándo empieza y forma de compra. Actualiza el mismo lead y le pone prioridad (★★★ caliente).

Es la misma lógica que la landing de diciembre. Cambian estas etiquetas: "Sitio web" + "ZWCAD" o "ZW3D", fuente "protechmexico.com" y campaña "Sitio web protechmexico.com".

## Validación (contra datos basura)
`validar.php` tiene las reglas, iguales a las de `site.js`. Todos los campos son obligatorios.
- **Teléfono:** 10 dígitos de México. Rechaza relleno como 5555555555, 4420000000, 1234567890, 442 123 4567 o 1212121212.
- **Nombre:** nombre y apellido, solo letras. Rechaza "test", "prueba", "asdf", etc.
- **Correo:** rechaza correos temporales (mailinator, yopmail…) y de prueba.

## Soporte técnico (`soporte.php`)
El formulario "¿Necesitas soporte técnico?" del Centro de descargas manda un correo a **soporte@protechmexico.com** con folio, datos del cliente y un enlace directo a su WhatsApp. Responder al correo le contesta al cliente (Reply-To).
- No usa credenciales: usa `mail()` del servidor.
- El remitente es `contacto@protechmexico.com` (cuenta real). Si el correo del dominio no está en SiteGround, revisa que el SPF del dominio incluya a SiteGround; si no, el aviso puede caer en spam.
- Límite: 5 solicitudes por hora por IP.

## Evaluación especial
El enlace "solicítala aquí" de las preguntas frecuentes de Descargas abre un formulario que envía a `cotizacion.php` con `tipo=evaluacion`. Entra a Odoo como "[Evaluación especial] Empresa · Producto", con la etiqueta "Evaluación especial" y lo que necesita evaluar en la descripción.

## Instalar en SiteGround
1. Sube `cotizacion.php`, `soporte.php` y `validar.php` a la raíz de `public_html` del sitio principal, junto a `wp-config.php`. WordPress no lo toca.
2. Copia el archivo de credenciales de Odoo de la landing como `odoo-config.php` **una carpeta arriba de public_html** del sitio principal. Debe quedar fuera de la web y nunca en el repositorio. Si ya existe ahí, no hagas nada.
3. Opcional: para mandar también a la hoja de cálculo, pon `config-hoja.php` en la misma carpeta.
4. Haz una prueba real desde el Inicio. Revisa que el lead aparezca en Odoo con sus etiquetas y que el paso 2 le agregue la calificación.

Si Odoo falla, el lead llega por correo a `fallback_email` (configurado en `odoo-config.php`).

## Vista previa
En `vista-previa.html` el formulario corre en modo demostración: no envía nada, solo muestra los pasos.

## Programa de Partners (tipo=partner)
El formulario de `/partner/` envía a `cotizacion.php` con `tipo=partner`. Entra a Odoo como Lead con el título `[Partner] Empresa · Programa de Partners · Distribuidor (reseller)|Referidor`, la etiqueta **Programa de Partners** y en "Interés" el giro y el comentario. No pide licencias. Basta con volver a subir `cotizacion.php`.
