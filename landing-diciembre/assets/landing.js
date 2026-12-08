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
  var ANNUAL = { pro: { ind: 10800, red: 11240 }, mfg: { ind: 12600, red: 13040 } };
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
    $$('[data-annual]').forEach(function (b) { b.textContent = money(ANNUAL[b.getAttribute('data-annual')][mode]); });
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

  /* Plan especial Standard */
  $$('.pick-plan').forEach(function (a) {
    a.addEventListener('click', function () {
      form.edicion.value = 'Plan especial ZWCAD Standard ($5,000 año 1)';
      form.modalidad.value = 'Plan especial 3 años';
      $('[data-sel-text]').textContent = 'Plan especial ZWCAD Standard · $5,000 + IVA el primer año';
      $('[data-sel]').hidden = false;
      $$('a.wa').forEach(function (w) { w.href = waHref('Hola ProTech, me interesa el plan especial de ZWCAD Standard desde $5,000.'); });
      track('plan', { edicion: 'Plan especial Standard' });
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
    if (ms <= 0) { txt = 'Las promociones de Fin de Año terminaron'; document.documentElement.classList.add('ended'); }
    else {
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
      txt = d >= 1 ? 'Promociones hasta el 18 de dic · quedan ' + d + (d === 1 ? ' día' : ' días') + ' ' + h + ' h'
                   : 'Último día de las promociones';
    }
    cd.textContent = txt;
  }
  tick(); setInterval(tick, 60000);

  /* ---------- Banner: red de puntos que reacciona al mouse ---------- */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function () {
    var cv = $('.hero-data'); if (!cv || reduce) return;
    var host = cv.parentNode, ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), pts = [], mx = -1e4, my = -1e4, vis = true;
    function size() {
      var r = host.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(110, W * H / 9000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: W * (.2 + Math.random() * .8), y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .8, b: Math.random() });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 5200) { var f = (5200 - d2) / 5200 * .9; p.vx += dx / Math.sqrt(d2 + 1) * f * .18; p.vy += dy / Math.sqrt(d2 + 1) * f * .18; }
        p.vx *= .985; p.vy *= .985;
        if (Math.abs(p.vx) < .08) p.vx += (Math.random() - .5) * .04; if (Math.abs(p.vy) < .08) p.vy += (Math.random() - .5) * .04;
        p.x += p.vx; p.y += p.vy; if (p.x < W * .15 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        for (var k = i + 1; k < pts.length; k++) { var q = pts[k], ex = p.x - q.x, ey = p.y - q.y, e = ex * ex + ey * ey;
          if (e < 9000) { ctx.strokeStyle = 'rgba(90,184,255,' + (1 - e / 9000) * .35 + ')'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        var near = d2 < 32000;
        ctx.fillStyle = near ? 'rgba(155,230,255,.95)' : 'rgba(90,184,255,' + (.45 + p.b * .4) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, near ? p.r + 1 : p.r, 0, 6.283); ctx.fill();
      }
      if (mx > 0) for (var t = 0; t < pts.length; t++) { var a = pts[t], gx = a.x - mx, gy = a.y - my, g = gx * gx + gy * gy;
        if (g < 32000) { ctx.strokeStyle = 'rgba(60,240,200,' + (1 - g / 32000) * .6 + ')'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); } }
      if (vis) requestAnimationFrame(draw);
    }
    host.addEventListener('mousemove', function (e) { var r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener('mouseleave', function () { mx = my = -1e4; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = vis; vis = es[0].isIntersecting; if (vis && !was) requestAnimationFrame(draw); }).observe(host);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 150); });
    size(); requestAnimationFrame(draw);
  })();

  /* ---------- BIM + IA: pestañas y videos al pasar el mouse o tocar ---------- */
  $$('.bia-tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-bia');
      $$('.bia-tabs button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
      $$('[data-bia-panel]').forEach(function (p) {
        var show = p.getAttribute('data-bia-panel') === k; p.hidden = !show;
        if (!show) $$('.fn', p).forEach(stop);
      });
    });
  });
  function play(f) { var v = $('video', f); f.classList.add('on'); v.preload = 'auto'; var r = v.play(); if (r && r.catch) r.catch(function () {}); }
  function stop(f) { var v = $('video', f); f.classList.remove('on'); v.pause(); }
  var hover = window.matchMedia && matchMedia('(hover: hover)').matches;
  $$('.fn').forEach(function (f) {
    if (hover) { f.addEventListener('mouseenter', function () { play(f); }); f.addEventListener('mouseleave', function () { stop(f); }); }
    f.addEventListener('click', function () {
      if (hover) return;
      var on = f.classList.contains('on'); $$('.fn').forEach(stop); if (!on) play(f);
    });
  });

  /* ---------- Migración: lista con imagen que cambia ---------- */
  $$('[data-mg]').forEach(function (mg) {
    var items = $$('.mg-i', mg), media = $$('.mg-m', mg);
    function go(k) {
      items.forEach(function (b) { var on = b.getAttribute('data-k') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      media.forEach(function (m) {
        var on = m.getAttribute('data-k') === k; m.classList.toggle('on', on);
        if (m.tagName === 'VIDEO') { if (on) { m.preload = 'auto'; var r = m.play(); if (r && r.catch) r.catch(function () {}); } else m.pause(); }
      });
    }
    items.forEach(function (b) {
      b.addEventListener('click', function () { go(b.getAttribute('data-k')); });
      b.addEventListener('mouseenter', function () { if (hover) go(b.getAttribute('data-k')); });
    });
  });

  render();
})();
