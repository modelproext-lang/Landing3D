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
  var payMode = 'contado'; /* lo que muestran las tarjetas: contado (15%) o msi (precio de lista) */
  var mode = 'ind';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  var track = function (ev, d) { if (window.ptTrack) window.ptTrack(ev, d); };

  /* ---------- WhatsApp: mensaje prellenado ---------- */
  var WA_NUM = '524426044489'; /* WhatsApp ProTech +52 442 604 4489 */
  function waHref(msg) { return 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(msg || 'Hola, vi la promoción de diciembre de ZWCAD y quiero una cotización.'); }
  $$('a.wa').forEach(function (a) {
    a.href = waHref(a.getAttribute('data-msg') || 'Hola, vi la promoción de diciembre de ZWCAD y quiero una cotización.');
    a.addEventListener('click', function () { track('whatsapp', { edicion: form.edicion.value || '' }); });
  });
  $$('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () { track(a.getAttribute('data-track')); });
  });

  /* ---------- Precios: individual / red ---------- */
  function render() {
    Object.keys(PLANS).forEach(function (k) {
      var p = PLANS[k][mode], card = $('[data-plan="' + k + '"]');
      var msi = payMode === 'msi', sLic = p.list * 0.15, lic = msi ? p.list : p.list - sLic, tot = (msi ? 0 : sLic) + p.ym;
      var m2 = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
      var h = msi
        ? '<div class="pc-pay"><small>Precio de lista</small><div class="pc-row"><b class="pc-big">' + money(p.list) + '</b><span class="pc-iva">MXN + IVA</span></div></div>'
        : '<div class="pc-pay"><small>Precio de contado</small><div class="pc-row"><s>' + money(p.list) + '</s><span class="pc-chip">−15%</span></div><div class="pc-row"><b class="pc-big">' + money(lic) + '</b><span class="pc-iva">MXN + IVA</span></div></div>';
      h += '<div class="pc-lines"><div class="pc-ln"><span class="k">Licencia perpetua</span><span class="v">' + (msi ? '<b>' + money(p.list) + '</b>' : '<s>' + money(p.list) + '</s><b>' + money(lic) + '</b>') + '</span>'
        + (msi ? '<span class="sv pc-no">Sin el 15%: no se acumula con MSI</span>' : '<span class="sv">Ahorras ' + money(sLic) + ' <span class="pc-chip">15%</span></span>') + '</div>'
        + '<div class="pc-ln"><span class="k">1 año de mantenimiento<small>con actualización a la próxima versión</small></span><span class="v"><s class="r">' + money(p.ym) + '</s></span>'
        + '<span class="sv">Incluido sin costo: ahorras ' + money(p.ym) + ' <span class="pc-chip">100%</span></span></div></div>';
      h += '<div class="pc-tot"><span class="pc-ti" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z"/></svg></span><div><span class="pc-tl">Ahorras en total</span><b>' + money(tot) + '</b><small>'
        + (msi ? 'Mantenimiento incluido ' + money(p.ym) : 'Licencia ' + money(sLic) + ' + mantenimiento ' + money(p.ym)) + '</small></div></div>';
      if (msi) h += '<div class="pc-msi"><p>Meses sin intereses</p><div class="mr"><span>3 MSI de</span><b>' + m2(p.list / 3) + '</b></div><div class="mr"><span>6 MSI de</span><b>' + m2(p.list / 6) + '</b></div><div class="mr t"><span>Total de la compra</span><b>' + money(p.list) + ' + IVA</b></div></div>'
        + '<p class="pc-nudge">De contado ahorrarías ' + money(sLic) + ' más. <button type="button" data-go-contado>Ver precio de contado</button></p>';
      $('[data-pc]', card).innerHTML = h;
      var btn = $('.pick', card); if (btn) btn.textContent = 'Cotizar ' + { std: 'Standard', pro: 'Professional', mfg: 'MFG' }[k] + (msi ? ' a meses' : '');
    });
    $('[data-mode-note]').textContent = MODE_NOTE[mode];
    var pn = $('[data-plans-note]'); if (pn) pn.textContent = payMode === 'msi' ? 'Precios de lista, a meses sin intereses (sin el 15%).' : 'Precios de contado con 15% de descuento.';
  }
  render();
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
    var ed = sel ? { std: 'Standard', pro: 'Professional', mfg: 'MFG' }[sel] : '';
    var msg = /meses/i.test(pay)
      ? 'Hola, quiero ZWCAD' + (ed ? ' ' + ed : '') + ' a meses sin intereses. ¿Qué opciones tengo?'
      : (ed ? 'Hola, me interesa ZWCAD ' + ed + ' con el 15% de descuento. ¿Me cotizan?' : 'Hola, me interesa ZWCAD con el 15% de descuento. ¿Me cotizan?');
    $$('a.wa').forEach(function (a) { a.href = waHref(msg); });
  }
  function select(k) { sel = k; showSel(); }
  function origin(t) { if (form.origen) form.origen.value = t; }
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-go-contado]'); if (!g) return;
    var c = $('.pick-pay[data-paym="contado"]'); if (c) c.click();
  });
  /* Forma de pago: solo cambia los precios de las tarjetas, sin mover la página */
  $$('.pick-pay').forEach(function (a) {
    a.addEventListener('click', function () {
      payMode = a.getAttribute('data-paym');
      $$('.pick-pay').forEach(function (x) { var on = x === a; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      render();
      if (sel) { pay = a.getAttribute('data-pay'); showSel(); }
      track('plan', { modalidad_pago: a.getAttribute('data-pay') });
    });
  });
  $$('.plan .pick').forEach(function (a) {
    a.addEventListener('click', function () {
      var k = a.closest('[data-plan]').getAttribute('data-plan');
      var po = $('.pick-pay.on'); if (po) pay = po.getAttribute('data-pay');
      select(k); origin('Precios · Cotizar ' + PLANS[k].name.replace(' 2026', '') + (pay ? ' · ' + pay : ''));
      track('plan', { edicion: PLANS[k].name, modalidad: MODE_LABEL[mode] });
      setTimeout(function () { var i = form.nombre; if (i && !i.value) i.focus({ preventScroll: true }); }, 450);
    });
  });

  /* ---------- UTM y tiempo de llenado ---------- */
  /* Se guardan 30 días: si el visitante llega por un anuncio y vuelve después, el lead sigue diciendo de qué anuncio vino.
     Si llega por otro anuncio, se reemplazan todos (cuenta el último anuncio). */
  var q = new URLSearchParams(location.search), UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem('pt_utm') || '{}'); if (!saved.t || Date.now() - saved.t > 30 * 864e5) saved = {}; } catch (e) { saved = {}; }
  if (UTM.some(function (k) { return q.get(k); })) {
    saved = { t: Date.now() };
    UTM.forEach(function (k) { if (q.get(k)) saved[k] = q.get(k).slice(0, 200); });
    try { localStorage.setItem('pt_utm', JSON.stringify(saved)); } catch (e) {}
  }
  UTM.forEach(function (k) { if (form[k]) form[k].value = saved[k] || ''; });
  form.t0.value = String(Date.now());

  /* ---------- Envío del formulario ---------- */
  var err = $('[data-ferr]');
  function showErr(msg) { err.innerHTML = msg; err.hidden = false; }
  /* WhatsApp: solo números, formato 442 123 4567 */
  function telDigits(v) { var d = String(v).replace(/\D/g, ''); if (d.length > 10 && d.indexOf('52') === 0) d = d.slice(2); return d.slice(0, 10); }
  function telFmt(d) { return d.length > 6 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d; }
  function telOk(d) { return /^[2-9]\d{9}$/.test(d) && !/^(\d)\1{9}$/.test(d) && d !== '1234567890' && !/^(\d{2})\1{4}$/.test(d); }
  form.whatsapp.addEventListener('input', function () { form.whatsapp.value = telFmt(telDigits(form.whatsapp.value)); });
  /* Captcha (Cloudflare Turnstile), solo si hay Site Key */
  var ts = $('[data-ts]', form), tsKey = ts && ts.getAttribute('data-sitekey');
  if (tsKey) {
    window.ptTs = function () { window.turnstile.render(ts, { sitekey: tsKey, language: 'es', theme: 'light' }); };
    var sc = document.createElement('script'); sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=ptTs&render=explicit'; sc.async = true; sc.defer = true; document.head.appendChild(sc);
  } else if (ts) ts.hidden = true;
  var MSG = { nombre: 'Escribe tu nombre.', empresa: 'Escribe el nombre de tu empresa.', whatsapp: 'Escribe un WhatsApp válido de 10 dígitos.', correo: 'Escribe un correo válido.', licencias: 'Elige cuántas licencias necesitas.', estado: 'Elige tu estado.', captcha: 'Confirma que no eres un robot.' };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var bad = [];
    if (form.nombre.value.trim().length < 3) bad.push('nombre');
    if (!telOk(telDigits(form.whatsapp.value))) bad.push('whatsapp');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(form.correo.value.trim())) bad.push('correo');
    if (!form.estado.value) bad.push('estado');
    if (!form.querySelector('[name=licencias]:checked')) bad.push('licencias');
    if (tsKey && !(form['cf-turnstile-response'] && form['cf-turnstile-response'].value)) bad.push('captcha');
    $$('input,select', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
    $('.chips', form).classList.toggle('bad', bad.indexOf('licencias') > -1);
    if (bad.length) {
      bad.forEach(function (n) { if (form[n] && form[n].setAttribute) form[n].setAttribute('aria-invalid', 'true'); });
      var first = form[bad[0]]; if (first && first.focus) first.focus(); else if (bad[0] === 'licencias') form.querySelector('[name=licencias]').focus();
      showErr(bad.map(function (n) { return MSG[n]; }).join('<br>'));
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
        showPaso2(res);
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Solicitar cotización';
        if (window.turnstile && tsKey) window.turnstile.reset();
        showErr('No pudimos enviar tus datos. Escríbenos por <a href="' + waHref('Hola, vi la promoción de diciembre de ZWCAD y quiero una cotización.') + '" target="_blank" rel="noopener">WhatsApp</a> o llama al <a href="tel:+524429494873">442 949 4873</a>.');
      });
  });

  /* ---------- Paso 2: calificación (actualiza el mismo lead) ---------- */
  var p2 = $('[data-paso2]');
  function showOk() { if (p2) p2.hidden = true; var ok = $('[data-fok]'); ok.hidden = false; ok.focus(); }
  function showPaso2(res) {
    if (!p2 || !res.ref) return showOk();
    p2.dataset.id = res.id || 0; p2.dataset.ref = res.ref; p2.dataset.sig = res.sig || '';
    var m = form.modalidad.value || '';   // si ya eligió modalidad, la dejamos marcada
    var pre = /meses/i.test(m) ? 'msi' : (/contado/i.test(m) ? 'contado' : '');
    if (pre) p2.compra.value = pre;
    [].forEach.call(p2.querySelectorAll('select'), mark);
    p2.hidden = false; p2.focus();
    p2.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function mark(sl) { sl.classList.toggle('has-v', !!sl.value); sl.classList.toggle('no-v', !sl.value); }
  if (p2) {
    [].forEach.call(p2.querySelectorAll('select'), function (sl) { mark(sl); sl.addEventListener('change', function () { mark(sl); }); });
    $('[data-skip]', p2).addEventListener('click', function () { track('paso2', { accion: 'omitir' }); showOk(); });
    p2.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(p2); fd.append('paso', '2'); fd.append('id', p2.dataset.id); fd.append('ref', p2.dataset.ref); fd.append('sig', p2.dataset.sig);
      var b = $('button[type="submit"]', p2); b.disabled = true; b.textContent = 'Enviando…';
      track('paso2', { accion: 'enviar' });
      fetch(form.action, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } }).catch(function () {}).then(showOk);
    });
  }

  /* ---------- Estado: se preselecciona solo si el anuncio lo trae (utm_content = conjunto con el estado) ---------- */
  (function () {
    var s = form.estado; if (!s) return;
    s.addEventListener('change', function () { s.removeAttribute('aria-invalid'); });
    function norm(t) { return ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' '; }
    var adset = norm(form.utm_content && form.utm_content.value); if (adset === '  ') return;
    var keys = [['cdmx', 'CMX'], ['df', 'CMX'], ['edomex', 'MEX'], ['edo mex', 'MEX'], ['estado de mexico', 'MEX'], ['nl', 'NLE'], ['slp', 'SLP'], ['bcs', 'BCS'], ['qroo', 'ROO'], ['qro', 'QUE'], ['gdl', 'JAL'], ['mty', 'NLE']];
    [].forEach.call(s.options, function (o) { if (o.value) keys.push([norm(o.text).trim(), o.value]); });
    keys.sort(function (x, y) { return y[0].length - x[0].length; });   // "baja california sur" antes que "baja california"
    var hit = null;
    keys.some(function (k) { if (adset.indexOf(' ' + k[0] + ' ') > -1) { hit = k[1]; return true; } });
    if (!hit && adset === ' mexico ') hit = 'MEX';
    if (hit) { s.value = hit; form.estado_ip.value = s.options[s.selectedIndex].text; }
  })();

  /* ---------- Cuenta regresiva (sincronizada con la vigencia real) ---------- */
  var cdTop = $('[data-cd-text]'), cdLab = $('[data-cd-label]'), cdN = $('[data-cd-n]');
  function tick() {
    var now = Date.now(), top, lab, ms = 0;
    if (now < START) { top = 'Promoción válida hasta el 18 de diciembre'; lab = 'La oferta termina en:'; ms = DEADLINE - now; }
    else if (now <= DEADLINE) { ms = DEADLINE - now; top = 'Solo hasta el 18 de diciembre'; lab = ms < 864e5 ? 'Último día · la oferta termina en:' : 'La oferta termina en:'; }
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
        if (g < 32000) { ctx.strokeStyle = 'rgba(92,200,255,' + (1 - g / 32000) * .6 + ')'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); } }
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
    f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button');
    f.addEventListener('click', function () { openVideo(f); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideo(f); } });
  });
  /* Video en grande (lightbox) */
  var vlb = document.createElement('div');
  vlb.className = 'vlb'; vlb.hidden = true; vlb.setAttribute('role', 'dialog'); vlb.setAttribute('aria-modal', 'true');
  vlb.innerHTML = '<div class="vlb-box"><button type="button" class="vlb-x" aria-label="Cerrar video">×</button>' +
    '<video controls playsinline loop muted></video><div class="vlb-t"><h3></h3><p></p></div></div>';
  (document.querySelector('.pt') || document.body).appendChild(vlb);
  var vlbV = $('video', vlb), vlbLast = null;
  function openVideo(f) {
    var v = $('video', f); $$('.fn').forEach(stop);
    vlbV.poster = v.getAttribute('poster') || ''; vlbV.src = v.getAttribute('src');
    $('h3', vlb).textContent = ($('h3', f).firstChild || {}).textContent ? $('h3', f).firstChild.textContent.trim() : $('h3', f).textContent;
    $('p', vlb).textContent = ($('figcaption p', f) || {}).textContent || '';
    vlbLast = f; vlb.hidden = false; document.documentElement.classList.add('vlb-open');
    var r = vlbV.play(); if (r && r.catch) r.catch(function () {});
    $('.vlb-x', vlb).focus();
    track('video', { funcion: $('h3', vlb).textContent });
  }
  function closeVideo() {
    if (vlb.hidden) return;
    vlbV.pause(); vlbV.removeAttribute('src'); vlbV.load();
    vlb.hidden = true; document.documentElement.classList.remove('vlb-open');
    if (vlbLast) vlbLast.focus();
  }
  $('.vlb-x', vlb).addEventListener('click', closeVideo);
  vlb.addEventListener('click', function (e) { if (e.target === vlb) closeVideo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeVideo(); });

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


  /* ---------- Avisos al formulario (usuario LT, calculadora) ---------- */
  function goForm(text) {
    if (text) { $('[data-sel-text]').textContent = text; $('[data-sel]').hidden = false; }
    var f = $('#cotizar'); if (f) f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { var i = form.nombre; if (i && !i.value) i.focus({ preventScroll: true }); }, 650);
  }
  function setLic(n) {
    var v = n <= 1 ? '1' : (n <= 5 ? '2-5' : '6+');
    var r = form.querySelector('[name=licencias][value="' + v + '"]'); if (r) r.checked = true;
  }

  /* Botón: tengo AutoCAD LT */
  $$('[data-lead-lt]').forEach(function (b) {
    b.addEventListener('click', function () {
      form.interes.value = 'Usuario AutoCAD LT · propuesta personalizada';
      if (!form.edicion.value) form.edicion.value = 'ZWCAD 2026 Standard';
      origin('Bloque ¿Usas AutoCAD LT?');
      var msg = 'Hola, uso AutoCAD LT y quiero conocer el plan especial para cambiarme a ZWCAD.';
      $$('a.wa').forEach(function (a) { a.href = waHref(msg); });
      track('plan', { interes: 'autocad_lt' });
      goForm('Tengo AutoCAD LT y quiero una propuesta personalizada');
    });
  });

  /* Botón: usuario LT que quiere la perpetua Standard */
  $$('[data-lead-std]').forEach(function (b) {
    b.addEventListener('click', function () {
      form.interes.value = 'Usuario AutoCAD LT · licencia perpetua Standard';
      pay = 'Contado con 15% de descuento'; select('std');
      track('plan', { interes: 'autocad_lt_perpetua' });
      goForm('Tengo AutoCAD LT · ZWCAD Standard perpetua de contado con 15%');
    });
  });

  /* ---------- Comparativa de versiones ---------- */
  (function () {
    var vr = $('.vr'); if (!vr) return;
    var only = $('[data-only]', vr), go = $('[data-vr-go]', vr);
    only.checked = true;
    function empties() {
      var pair = vr.getAttribute('data-pair'), key = pair === 'lt' ? 'dl' : 'df';
      $$('.vr-cat', vr).forEach(function (c) {
        var all = $$('.vr-r', c), dif = all.filter(function (r) { return r.getAttribute('data-' + key) === '1'; });
        var n = only.checked ? dif.length : all.length;
        c.classList.toggle('empty', only.checked && !dif.length);
        $('[data-cat-n]', c).textContent = n + (only.checked ? (n === 1 ? ' diferencia' : ' diferencias') : ' funciones');
      });
    }
    var VK = {
      full: { cov: 81, tot: 81, ex: 14, t1: 'Funciones de AutoCAD® cubiertas', d1: 'Todo lo que haces en AutoCAD® lo haces en ZWCAD Professional.', d2: 'Funciones que AutoCAD® no incluye.' },
      lt: { cov: 58, tot: 60, ex: 21, t1: 'Funciones de AutoCAD LT® cubiertas', d1: 'Smart Match y GIS vienen en ZWCAD Professional.', d2: 'Funciones que AutoCAD LT® no incluye.' }
    };
    function kpis(p) {
      var d = VK[p], sum = $('.vr-sum', vr);
      sum.classList.remove('sw'); void sum.offsetWidth; sum.classList.add('sw');
      ['t1', 'd1', 'd2'].forEach(function (k) { $('[data-vk="' + k + '"]', vr).textContent = d[k]; });
      ['cov', 'tot', 'ex'].forEach(function (k) {
        var el = $('[data-vk="' + k + '"]', vr), from = +el.textContent || 0, to = d[k];
        if (reduce || from === to) { el.textContent = to; return; }
        var t0 = performance.now();
        (function step(t) { var q = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - q, 3); el.textContent = Math.round(from + (to - from) * e); if (q < 1) requestAnimationFrame(step); })(t0);
      });
    }
    $$('.vr-pick button', vr).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.getAttribute('data-pair');
        vr.setAttribute('data-pair', p);
        $$('.vr-pick button', vr).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        $$('.vr-more', vr).forEach(function (s) { s.hidden = s.getAttribute('data-sum') !== p; s.open = false; });
        kpis(p);
        go.textContent = p === 'lt' ? 'Cotiza ZWCAD Standard' : 'Cotiza ZWCAD Professional';
        empties();
        track('select_item', { comparativa: p });
      });
    });
    only.addEventListener('click', function () {
      only.checked = !only.checked;
      vr.classList.toggle('only', only.checked);
      only.setAttribute('aria-pressed', String(!only.checked));
      $('[data-only-t]', only).textContent = only.checked ? 'Ver todas las funciones' : 'Ver solo diferencias';
      empties();
      track('select_item', { comparativa_vista: only.checked ? 'diferencias' : 'todo' });
    });
    /* Acordeón: se abre al pasar el mouse y se cierra al pasar a otra categoría */
    var cats = $$('.vr-cat', vr), hv = null;
    function openOnly(c) {
      var y0 = c.getBoundingClientRect().top;
      cats.forEach(function (x) { if (x !== c && x.open) x.open = false; });
      c.open = true;
      var dy = c.getBoundingClientRect().top - y0; if (Math.abs(dy) > 1) window.scrollBy(0, dy);
    }
    cats.forEach(function (c) {
      var s = $('summary', c);
      s.addEventListener('click', function (e) { e.preventDefault(); if (c.open) c.open = false; else openOnly(c); });
    });
    go.addEventListener('click', function () {
      var k = vr.getAttribute('data-pair') === 'lt' ? 'std' : 'pro';
      select(k);
    });
    empties();
  })();

  /* ---------- Calculadora de ahorro ---------- */
  (function () {
    var c = $('.calc'); if (!c) return;
    var AC = { std: { name: 'AutoCAD LT®', price: 6840, zw: 'std' }, pro: { name: 'AutoCAD®', price: 28260, zw: 'pro' }, mfg: { name: 'AutoCAD®', price: 28260, zw: 'mfg' } };
    var LT_REF = 6840;
    var st = { ac: 'pro', cur: 28260, n: 1, y: 3, t: 'ind' };
    var o = function (k) { return $('[data-cc="' + k + '"]', c); };
    var cur = $('#cc-cur'), nIn = $('#cc-n'), out = $('.calc-out', c);
    function num(s) { return Math.max(0, parseFloat(String(s).replace(/[^0-9.]/g, '')) || 0); }
    function yrs(n) { return n + (n === 1 ? ' año' : ' años'); }
    function lic(n) { return n + (n === 1 ? ' licencia' : ' licencias'); }
    function short(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; return s + '$' + (a >= 1e6 ? (a / 1e6).toFixed(1).replace('.0', '') + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : a >= 1e3 ? (a / 1e3).toFixed(1).replace('.0', '') + 'k' : Math.round(a).toLocaleString('en-US')); }
    var last = null;
    function calc() {
      var k = AC[st.ac].zw, P = PLANS[k], p = P[st.t], price = Math.round(p.list * 0.85);
      var zw = price * st.n, yearly = [];
      for (var y = 1; y <= st.y; y++) yearly.push(st.cur * st.n * y - zw);
      var sub = st.cur * st.n * st.y, save = sub - zw, pct = sub > 0 ? Math.round(save / sub * 100) : 0, pay = 0;
      for (var z = 1; z <= 10; z++) { if (st.cur * st.n * z >= zw) { pay = z; break; } }
      return { k: k, P: P, p: p, price: price, zw: zw, sub: sub, save: save, pct: pct, yearly: yearly, pay: pay };
    }
    function bars(r) {
      var ac = [], zw = [], y;
      for (y = 1; y <= st.y; y++) { ac.push(st.cur * st.n); zw.push(y === 1 ? r.zw : 0); }
      var max = Math.max.apply(null, ac.concat(zw).concat([1])), html = '';
      for (y = 0; y < st.y; y++) {
        html += '<div class="c2-g" style="--d:' + (y * .08) + 's">' +
          '<div class="c2-pair">' +
            '<div class="c2-b ac" style="--hp:' + Math.max(.03, ac[y] / max).toFixed(3) + '"><span class="c2-bv">' + short(ac[y]) + '</span><i></i></div>' +
            '<div class="c2-b zw' + (y ? ' zero' : '') + '" style="--hp:' + Math.max(.03, zw[y] / max).toFixed(3) + '"><span class="c2-bv">' + short(zw[y]) + '</span><i></i></div>' +
          '</div><div class="c2-nm"><span class="ac">AutoCAD</span><span class="zw">ZWCAD</span></div><small>Año ' + (y + 1) + '</small></div>';
      }
      var box = o('bars'); box.innerHTML = html; box.style.setProperty('--n', st.y);
    }
    function render() {
      var r = calc(); last = r;
      var zname = r.P.name.replace(' 2026', '') + ' · ' + MODE_LABEL[st.t];
      var lt = st.ac === 'std';
      var rec = r.save < 0, low = st.cur > 0 && st.cur < LT_REF;
      c.classList.toggle('c2-low', low);
      o('k').textContent = low ? 'Tenemos una opción para ti' : '¿Cuánto puedes ahorrar en ' + yrs(st.y) + '?';
      o('svl').textContent = rec ? 'Recuperas tu inversión' : 'Ahorro acumulado';
      o('save').textContent = rec ? (r.pay ? 'Alrededor del año ' + r.pay : 'A largo plazo') : money(r.save);
      o('svc').hidden = rec;
      o('pct').textContent = rec ? 'Después, todo es ahorro: la licencia es tuya.' : r.pct + '% menos que tu suscripción';
      o('spt').textContent = (lt || low) ? '¿Quieres ahorrar desde el primer año?' : '¡Tenemos opciones especiales para ti!';
      o('spd').textContent = (lt || low) ? 'Contacta a nuestros especialistas: tenemos planes especiales para ti.' : 'Uno de nuestros asesores puede ayudarte a conocer nuestros planes especiales y encontrar la mejor opción para tu presupuesto.';
      o('sub').textContent = money(r.sub);
      o('zw').textContent = money(r.zw);
      o('acname').textContent = AC[st.ac].name;
      o('zname').textContent = r.P.name.replace(' 2026', '');
      o('acy').textContent = 'Suscripción, ' + yrs(st.y);
      o('curl').textContent = '¿Cuánto pagas al año por ' + AC[st.ac].name + '?';
      o('lgac').textContent = AC[st.ac].name;
      o('lgzw').textContent = r.P.name.replace(' 2026', '');
      out.classList.remove('neg');
      var msg;
      if (r.save >= 0 && r.pay === 1) msg = 'Pagas menos desde el primer año, y la licencia sigue siendo tuya.';
      else if (r.save >= 0) msg = 'Tu licencia se paga sola en el año ' + r.pay + '. Desde ahí, todo es ahorro.';
      else if (r.pay) msg = 'Tu licencia se paga sola alrededor del año ' + r.pay + '. Desde ahí, todo es ahorro.';
      else msg = 'Con estos montos la suscripción cuesta menos en este periodo.';
      o('msg').textContent = msg;
      o('sp').hidden = !(lt || st.cur < LT_REF);
      o('how').textContent = 'Cálculo: ' + AC[st.ac].name + ' ' + money(st.cur) + ' × ' + lic(st.n) + ' × ' + yrs(st.y) + ' vs ' + r.P.name.replace(' 2026', '') + ' ' + money(r.price) + ' × ' + lic(st.n) +
        ' (pago único de contado con 15%). Sin incrementos futuros supuestos. MXN sin IVA.';
      bars(r);
    }
    function seg(g, v) {
      $$('[data-g="' + g + '"] button', c).forEach(function (b) { var on = b.getAttribute('data-v') === v; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
    }
    $$('[data-g]', c).forEach(function (g) {
      var k = g.getAttribute('data-g');
      $$('button', g).forEach(function (b) {
        b.addEventListener('click', function () { var v = b.getAttribute('data-v'); st[k] = k === 'y' ? +v : v; seg(k, v); render(); });
      });
    });
    $$('.c2-ac button', c).forEach(function (b) {
      b.addEventListener('click', function () {
        st.ac = b.getAttribute('data-ac'); st.cur = AC[st.ac].price; cur.value = st.cur.toLocaleString('en-US');
        if (st.ac === 'std' && st.y < 3) { st.y = 3; seg('y', '3'); }
        $$('.c2-ac button', c).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
        render();
      });
    });
    cur.addEventListener('input', function () { st.cur = num(cur.value); render(); });
    cur.addEventListener('blur', function () { cur.value = st.cur.toLocaleString('en-US'); });
    function setN(n) { st.n = Math.max(1, Math.min(200, n || 1)); render(); }
    nIn.addEventListener('input', function () { setN(parseInt(nIn.value, 10)); });
    nIn.addEventListener('blur', function () { nIn.value = st.n; });
    $$('.calc-qty button', c).forEach(function (b) { b.addEventListener('click', function () { setN(st.n + +b.getAttribute('data-q')); nIn.value = st.n; }); });
    function summary(r) {
      return 'Usa ' + AC[st.ac].name + ' · paga ' + money(st.cur) + '/año por licencia · ' + lic(st.n) + ' · ' + MODE_LABEL[st.t] + ' · periodo ' + yrs(st.y) +
        ' · compara con ' + r.P.name + ' · suscripción ' + money(r.sub) + ' vs ZWCAD ' + money(r.zw) + ' · ahorro ' + money(r.save) + ' (' + r.pct + '%)';
    }
    function toForm(interes, label, ev) {
      var r = last || calc();
      form.edicion.value = r.P.name;
      form.modalidad.value = MODE_LABEL[st.t] + (pay ? ' · ' + pay : '');
      form.calculo.value = summary(r);
      if (interes) form.interes.value = interes;
      else if (st.ac === 'std' && !form.interes.value) form.interes.value = 'Usuario AutoCAD LT · propuesta personalizada';
      setLic(st.n);
      origin(ev === 'calculadora' ? 'Calculadora de ahorro' : 'Calculadora · planes especiales');
      var msg = interes ? 'Hola, quiero conocer sus planes especiales.' : 'Hola, quiero una propuesta personalizada.';
      $$('a.wa').forEach(function (a) { a.href = waHref(msg); });
      track('plan', { origen: ev, edicion: r.P.name, licencias: st.n, ahorro: Math.round(r.save) });
      goForm(label);
    }
    $('.calc-go', c).addEventListener('click', function () {
      var r = last || calc();
      toForm('', r.P.name.replace(' 2026', '') + ' · ' + MODE_LABEL[st.t] + ' · ' + lic(st.n) + ' · cálculo de ahorro a ' + yrs(st.y), 'calculadora');
    });
    $('.c2-sp-go', c).addEventListener('click', function () {
      var lowP = st.ac !== 'std';
      toForm(lowP ? 'Planes especiales · paga menos de ' + money(LT_REF) + ' al año' : 'Usuario AutoCAD LT · planes especiales',
        lowP ? 'Quiero conocer los planes especiales' : 'Quiero conocer los planes especiales para usuarios de AutoCAD LT', 'calculadora_plan_especial');
    });
    render();
  })();

  /* ---------- Beneficios: abrir al tocar (pantallas sin mouse) ---------- */
  /* Versión corta: la calculadora se abre con un botón */
  $$('[data-calc-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var body = $('#calc-body'), open = body.hidden;
      body.hidden = !open; $$('[data-calc-extra]').forEach(function (x) { x.hidden = !open; });
      b.setAttribute('aria-expanded', open); b.classList.toggle('open', open);
      b.firstChild.textContent = open ? 'Ocultar calculadora' : 'Calcula tu ahorro';
      if (open) { window.dispatchEvent(new Event('resize')); track('calc_open'); }
    });
  });

  /* Versión corta: en escritorio, "Qué incluye" de cada versión se ve abierto */
  if (matchMedia('(min-width: 761px)').matches) $$('.plan-inc').forEach(function (d) { d.open = true; });

  $$('.bn').forEach(function (b) {
    b.setAttribute('tabindex', '0');
    function t() { if (hover) return; var on = !b.classList.contains('open'); $$('.bn').forEach(function (x) { x.classList.remove('open'); }); b.classList.toggle('open', on); }
    b.addEventListener('click', t);
    b.addEventListener('focus', function () { if (hover) b.classList.add('open'); });
    b.addEventListener('blur', function () { b.classList.remove('open'); });
  });

  /* ---------- Entrada suave al hacer scroll ---------- */
  (function () {
    var els = $$('.rv'); if (!els.length || reduce || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('rv-on');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  })();

  render();
})();
