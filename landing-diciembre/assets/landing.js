(function () {
  var WA = '524426044489';
  /* Vigencia real de la campaña (hora del centro de México). El contador no se reinicia. */
  var START = new Date('2026-12-14T00:00:00-06:00');
  var DEADLINE = new Date('2026-12-18T23:59:59-06:00');

  /* Precios MXN + IVA. ym = valor del mantenimiento anual incluido. */
  var PLANS = {
    std: { name: 'ZWCAD 2026 Standard',     ind: { list: 17980, ym: 3600 }, red: { list: 18980, ym: 3800 } },
    pro: { name: 'ZWCAD 2026 Professional', ind: { list: 23980, ym: 4800 }, red: { list: 24980, ym: 5000 } },
    mfg: { name: 'ZWCAD MFG 2026',          ind: { list: 27980, ym: 5600 }, red: { list: 28980, ym: 5800 } }
  };
  var MODE_LABEL = { ind: 'Standalone', red: 'Network' };
  var MODE_WA = { ind: 'Standalone', red: 'Network' };
  var MODE_NOTE = { ind: 'Standalone: una licencia instalada en un equipo.', red: 'Network: instalada en un servidor y compartida por tu equipo.' };
  var pay = '';
  var mode = 'ind';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var track = function (ev, d) { if (window.ptTrack) window.ptTrack(ev, d); };

  /* ---------- WhatsApp: mensaje prellenado ---------- */
  function waHref(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }
  $$('a.wa').forEach(function (a) {
    a.href = waHref(a.getAttribute('data-msg') || 'Hola ProTech, quiero la licencia perpetua ZWCAD con 15% de descuento.');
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
      if (sel) showSel();
    });
  });

  /* ---------- Elegir edición: llena el formulario y el WhatsApp ---------- */
  var form = $('#lead-form');
  var sel = null;
  function showSel() {
    var parts = [];
    if (sel) { var p = PLANS[sel]; parts.push(p.name + ' · ' + MODE_LABEL[mode]); form.edicion.value = p.name; }
    if (pay) parts.push(pay);
    form.modalidad.value = (sel ? MODE_LABEL[mode] : '') + (sel && pay ? ' · ' : '') + pay;
    if (!parts.length) return;
    $('[data-sel-text]').textContent = parts.join(' · ');
    $('[data-sel]').hidden = false;
    var msg = 'Hola ProTech, quiero cotizar ' + (sel ? PLANS[sel].name + ' ' + MODE_WA[mode] : 'una licencia perpetua ZWCAD') + (pay ? ', pago: ' + pay.toLowerCase() : '') + '.';
    $$('a.wa').forEach(function (a) { a.href = waHref(msg); });
  }
  function select(k) { sel = k; showSel(); }
  $$('.pick-pay').forEach(function (a) {
    a.addEventListener('click', function () {
      pay = a.getAttribute('data-pay'); showSel();
      track('plan', { modalidad_pago: pay });
      setTimeout(function () { var i = form.nombre; if (i && !i.value) i.focus({ preventScroll: true }); }, 450);
    });
  });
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

  /* ---------- Cuenta regresiva (sincronizada con la vigencia real) ---------- */
  var cdTop = $('[data-cd-text]'), cdLab = $('[data-cd-label]'), cdN = $('[data-cd-n]');
  function tick() {
    var now = Date.now(), top, lab, ms = 0;
    if (now < START) { top = 'Promoción del 14 al 18 de diciembre'; lab = 'Válida del lunes 14 al viernes 18 de diciembre · termina en'; ms = DEADLINE - now; }
    else if (now <= DEADLINE) { ms = DEADLINE - now; top = 'Solo hasta el 18 de diciembre'; lab = ms < 864e5 ? 'Último día de la promoción · termina en' : 'La promoción termina en'; }
    else { top = 'La promoción terminó el 18 de diciembre'; lab = 'La promoción terminó el 18 de diciembre de 2026'; document.documentElement.classList.add('ended'); }
    cdTop.textContent = top;
    if (cdLab) cdLab.textContent = lab;
    if (cdN) {
      cdN.hidden = !(ms > 0);
      var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      $('[data-d]').textContent = d; $('[data-h]').textContent = h; $('[data-m]').textContent = m;
    }
  }
  tick(); setInterval(tick, 30000);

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

  /* ---------- Menú flotante: aparece después del banner y marca la sección activa ---------- */
  (function () {
    var nav = $('.pnav'); if (!nav) return;
    var links = $$('.pnav-l a', nav), secs = links.map(function (a) { return $(a.getAttribute('href')); }),
        hero = $('.hero'), formSec = $('#cotiza'), cur = -1;
    function upd() {
      var show = hero.getBoundingClientRect().bottom < 80;
      var fr = formSec.getBoundingClientRect(), inForm = fr.top < innerHeight * .6 && fr.bottom > innerHeight * .3;
      nav.classList.toggle('show', show);
      document.documentElement.classList.toggle('form-on', inForm);
      var y = innerHeight * .35, k = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) k = i; });
      if (k !== cur) {
        cur = k;
        links.forEach(function (a, i) { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        if (k >= 0) { var l = links[k], box = l.parentNode; box.scrollTo({ left: l.offsetLeft - box.clientWidth / 2 + l.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); }
      }
    }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  render();
})();
