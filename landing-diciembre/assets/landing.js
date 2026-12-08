(function () {
  var WA = '524426044489';
  var DEADLINE = new Date('2026-12-18T23:59:59-06:00');

  /* Precios MXN + IVA. ym = valor del mantenimiento anual incluido. */
  var PLANS = {
    std: { name: 'ZWCAD Standard',     ind: { list: 17980, ym: 3600 }, red: { list: 18980, ym: 3800 } },
    pro: { name: 'ZWCAD Professional', ind: { list: 23980, ym: 4800 }, red: { list: 24980, ym: 5000 } },
    mfg: { name: 'ZWCAD MFG',          ind: { list: 27980, ym: 5600 }, red: { list: 28980, ym: 5800 } }
  };
  var MODE_LABEL = { ind: 'Individual', red: 'Red (flotante)' };
  var MODE_WA = { ind: 'licencia individual', red: 'licencia de red' };
  var MODE_NOTE = { ind: 'Una licencia instalada en un equipo.', red: 'Instalada en un servidor y compartida por tu equipo. $1,000 MXN más por licencia.' };
  var mode = 'ind';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var track = function (ev, d) { if (window.ptTrack) window.ptTrack(ev, d); };

  /* ---------- WhatsApp: mensaje prellenado ---------- */
  function waHref(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('a.wa').forEach(function (a) {
    a.href = waHref(a.getAttribute('data-msg') || 'Hola ProTech, quiero la Oferta de Fin de Año de ZWCAD.');
    a.addEventListener('click', function () { track('whatsapp', { edicion: form.edicion.value || '' }); });
  });
  $$('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () { track(a.getAttribute('data-track')); });
  });

  /* ---------- Precios: individual / red ---------- */
  function render() {
    Object.keys(PLANS).forEach(function (k) {
      var p = PLANS[k][mode], card = $('[data-plan="' + k + '"]');
      var price = p.list * 0.85, save = p.list - price + p.ym;
      $('[data-f="list"]', card).textContent = money(p.list);
      $('[data-f="price"]', card).textContent = money(price);
      $('[data-f="ym"]', card).textContent = money(p.ym);
      $('[data-f="save"]', card).textContent = money(save);
    });
    $('[data-mode-note]').textContent = MODE_NOTE[mode];
  }
  $$('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.getAttribute('data-mode');
      $$('.tabs button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      render();
      if (form.edicion.value) select(form.edicion.value);
    });
  });

  /* ---------- Elegir edición: llena el formulario y el WhatsApp ---------- */
  var form = $('#lead-form');
  function select(k) {
    var p = PLANS[k];
    form.edicion.value = p.name;
    form.modalidad.value = MODE_LABEL[mode];
    var txt = p.name + ' · ' + MODE_LABEL[mode] + ' · ' + money(p[mode].list * 0.85) + ' + IVA';
    $('[data-sel-text]').textContent = txt;
    $('[data-sel]').hidden = false;
    $$('a.wa').forEach(function (a) {
      a.href = waHref('Hola ProTech, quiero la Oferta de Fin de Año de ' + p.name + ', ' + MODE_WA[mode] + '.');
    });
  }
  $$('.plan .pick').forEach(function (a) {
    a.addEventListener('click', function () {
      var k = a.closest('[data-plan]').getAttribute('data-plan');
      select(k);
      track('plan', { edicion: PLANS[k].name, modalidad: MODE_LABEL[mode] });
      setTimeout(function () { var i = form.nombre; if (i && !i.value) i.focus({ preventScroll: true }); }, 450);
    });
  });

  /* ---------- UTM y tiempo de llenado ---------- */
  var q = new URLSearchParams(location.search);
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) {
    var v = q.get(k) || sessionStorage.getItem('pt_' + k) || '';
    if (q.get(k)) sessionStorage.setItem('pt_' + k, v);
    if (form[k]) form[k].value = v;
  });
  form.t0.value = String(Date.now());

  /* ---------- Envío del formulario ---------- */
  var err = $('[data-ferr]');
  function showErr(msg) { err.innerHTML = msg; err.hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var bad = ['nombre', 'empresa', 'whatsapp', 'correo'].filter(function (n) { return !form[n].checkValidity() || !form[n].value.trim(); });
    var digits = form.whatsapp.value.replace(/\D/g, '');
    if (digits.length < 10) bad.push('whatsapp');
    $$('input', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
    if (bad.length) {
      bad.forEach(function (n) { form[n].setAttribute('aria-invalid', 'true'); });
      form[bad[0]].focus();
      showErr('Revisa los campos marcados. El WhatsApp debe tener 10 dígitos.');
      return;
    }
    var btn = $('button[type="submit"]', form);
    btn.disabled = true; btn.textContent = 'Enviando…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error || 'send');
        track('lead', { edicion: form.edicion.value || 'sin definir', licencias: (form.querySelector('[name=licencias]:checked') || {}).value || '' });
        form.hidden = true;
        var ok = $('[data-fok]'); ok.hidden = false; ok.focus();
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Quiero mi cotización';
        showErr('No pudimos enviar tus datos. Escríbenos por <a href="' + waHref('Hola ProTech, quiero la Oferta de Fin de Año de ZWCAD.') + '" target="_blank" rel="noopener">WhatsApp</a> o llama al <a href="tel:+524429494873">442 949 4873</a>.');
      });
  });

  /* ---------- Cuenta regresiva ---------- */
  var cd = $('[data-cd-text]');
  function tick() {
    var ms = DEADLINE - Date.now();
    var txt;
    if (ms <= 0) { txt = 'La Oferta de Fin de Año terminó'; document.documentElement.classList.add('ended'); }
    else {
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
      txt = d >= 1 ? 'Termina el 18 de dic · quedan ' + d + (d === 1 ? ' día' : ' días') + ' ' + h + ' h'
                   : 'Último día · termina hoy a las 11:59 p. m.';
    }
    cd.textContent = txt;
  }
  tick(); setInterval(tick, 60000);

  render();
})();
