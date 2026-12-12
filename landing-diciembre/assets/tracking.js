/* Carga Meta Pixel y GA4 solo si hay IDs en window.PT_CONFIG (ver index.html). */
(function () {
  var c = window.PT_CONFIG || {};

  if (c.metaPixelId) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', c.metaPixelId);
    fbq('track', 'PageView');
  }

  if (c.ga4Id) {
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(c.ga4Id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', c.ga4Id);
  }

  /* Uso: ptTrack('lead', {edicion:'pro'}) · ptTrack('whatsapp') · ptTrack('phone') · ptTrack('email') */
  window.ptTrack = function (ev, data) {
    data = data || {};
    if (ev === 'llamada') ev = 'phone';
    var meta = { lead: 'Lead', whatsapp: 'Contact', phone: 'Contact', email: 'Contact', plan: 'ViewContent', pdf: 'ViewContent' }[ev];
    var ga = { lead: 'generate_lead', whatsapp: 'contact_whatsapp', phone: 'contact_phone', email: 'contact_email', plan: 'select_item', pdf: 'file_download', video: 'video_play', calc_open: 'calculadora_abierta' }[ev];
    try { if (window.fbq && meta) fbq('track', meta, Object.assign({ content_name: 'ZWCAD Fin de Año 2026', channel: ev }, data)); } catch (e) {}
    try { if (window.gtag && ga) gtag('event', ga, Object.assign({ campaign: 'zwcad_fin_de_anio_2026' }, data)); } catch (e) {}
  };
})();
