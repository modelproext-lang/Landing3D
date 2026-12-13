(function(){
  var WA='524426044489';
  function link(m){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(m);}
  function track(ev,p){try{if(window.gtag)gtag('event',ev,p||{});if(window.fbq)fbq('track',ev==='generate_lead'?'Lead':'Contact');}catch(e){}}
  var root=document;
  // validación común de formularios: evita datos basura (teléfonos falsos, nombres de prueba, correos temporales)
  function telDig(v){var d=String(v).replace(/\D/g,'');if(d.length===13&&d.indexOf('521')===0)d=d.slice(3);else if(d.length===12&&d.indexOf('52')===0)d=d.slice(2);return d.slice(0,10);}
  function telFmt(d){return d.length>6?d.slice(0,3)+' '+d.slice(3,6)+' '+d.slice(6):d.length>3?d.slice(0,3)+' '+d.slice(3):d;}
  function telOk(d){
    if(!/^[2-9]\d{9}$/.test(d))return false;
    if(/(\d)\1{5}/.test(d))return false;
    if(/^(\d\d)\1{4}$/.test(d)||/^(\d{5})\1$/.test(d)||new Set(d.split('')).size<4)return false;
    var up='01234567890123',dn='98765432109876';for(var i=0;i<=3;i++){var c=d.substr(i,7);if(up.indexOf(c)>-1||dn.indexOf(c)>-1)return false;}
    return true;}
  var JUNK=/^(test|prueba|asdf|qwer|xxx|aaa|abc|na|no|nada|ninguno|hola|demo)/i;
  function nameOk(v){v=v.trim();var w=v.split(/\s+/).filter(function(x){return x.replace(/[^a-záéíóúüñ]/gi,'').length>=2;});
    return /^[a-záéíóúüñ.'\- ]{5,}$/i.test(v)&&w.length>=2&&!/(.)\1\1/i.test(v)&&!JUNK.test(v);}
  var TMP=/@(mailinator|yopmail|guerrillamail|sharklasers|10minutemail|tempmail|temp-mail|trashmail|getnada|dispostable|maildrop|fakeinbox|throwawaymail|mintemail|emailondeck|example|test)\./i;
  function mailOk(v){v=v.trim();return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)&&!TMP.test(v)&&!/^(test|prueba|asdf|qwer|xxx|aaa|abc|correo|email|mail)@/i.test(v);}
  function txtOk(v,n){v=v.trim();return v.length>=n&&/[a-záéíóúüñ]{2,}/i.test(v)&&!/(.)\1{3}/.test(v);}
  var ERR={nombre:'Escribe tu nombre y apellido reales.',empresa:'Escribe el nombre de tu empresa.',whatsapp:'Revisa tu número: escribe tus 10 dígitos reales de celular o teléfono.',correo:'Escribe un correo válido (no temporales).',estado:'Elige tu estado.',producto:'Elige el producto.',tipo_sol:'Elige el tipo de solicitud.',mensaje:'Describe el problema (mínimo 15 caracteres).'};
  root.querySelectorAll('.wa').forEach(function(a){
    a.href=link(a.getAttribute('data-msg')||'Hola ProTech');a.target='_blank';a.rel='noopener';
    a.addEventListener('click',function(){track('whatsapp_click',{label:a.getAttribute('data-msg')});});
  });
  // tabs (each .tabs-wrap is independent)
  root.querySelectorAll('.tabs-wrap').forEach(function(w){
    var bs=w.querySelectorAll('.tabs button, .z3-tablist button');
    bs.forEach(function(b){b.addEventListener('click',function(){
      bs.forEach(function(x){x.classList.toggle('on',x===b);});
      w.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.getAttribute('data-panel')!==b.getAttribute('data-tab');});
      w.querySelectorAll('[data-panel] video').forEach(function(v){if(v.closest('[hidden]'))v.pause();else{v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){});}});
    });});
    // el video de la pestaña visible se reproduce solo cuando la sección está en pantalla
    if(w.querySelector('[data-panel] video')&&'IntersectionObserver' in window)new IntersectionObserver(function(es){w.querySelectorAll('[data-panel] video').forEach(function(v){if(es[0].isIntersecting&&!v.closest('[hidden]')){v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){});}else v.pause();});},{threshold:.25}).observe(w);
  });
  // forms -> WhatsApp
  root.querySelectorAll('form[data-wa]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();var parts=[f.getAttribute('data-wa')];
      f.querySelectorAll('[data-label]').forEach(function(el){if(el.value)parts.push(el.getAttribute('data-label')+': '+el.value);});
      track('generate_lead',{form:f.id});
      var a=document.createElement('a');a.href=link(parts.join('\n'));a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
    });
  });
  // menu
  var nav=root.querySelector('.nav'),bg=root.querySelector('.burger');
  bg.addEventListener('click',function(){var o=nav.classList.toggle('mopen');bg.setAttribute('aria-expanded',o);});
  root.querySelectorAll('.dd-t').forEach(function(t){t.addEventListener('click',function(){
    var li=t.parentNode,o=li.classList.toggle('open');t.setAttribute('aria-expanded',o);
    root.querySelectorAll('.dd.open').forEach(function(x){if(x!==li){x.classList.remove('open');x.querySelector('.dd-t').setAttribute('aria-expanded','false');}});
  });});
  // "Productos" no es una página: al tocarlo solo abre su submenú
  root.querySelectorAll('.dd-nl').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var t=a.parentNode.querySelector('.dd-t');if(t)t.click();});});
  document.addEventListener('click',function(e){if(!e.target.closest('.dd'))root.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open');});});

  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  // hero slider
  document.querySelectorAll('.pt .hs').forEach(function(hs){
    var slides=hs.querySelectorAll('.hs-slide'),nav=hs.querySelector('.hs-nav'),i=0,t=null,DUR=7000;
    hs.style.setProperty('--dur',DUR/1000+'s');
    slides.forEach(function(sl,k){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=sl.getAttribute('data-tab');
      b.addEventListener('click',function(){go(k,true);});nav.appendChild(b);});
    var tabs=nav.querySelectorAll('button');
    function go(k,user){
      slides[i].classList.remove('on');tabs[i].classList.remove('on');tabs[i].setAttribute('aria-selected','false');
      i=(k+slides.length)%slides.length;
      slides[i].classList.add('on');var tb=tabs[i];tb.classList.remove('on');void tb.offsetWidth;tb.classList.add('on');tb.setAttribute('aria-selected','true');
      hs.classList.toggle('is-dark',slides[i].classList.contains('dark'));
      slides.forEach(function(s,n){s.setAttribute('aria-hidden',n!==i);});
      clearTimeout(t);if(!reduce&&!hs.classList.contains('paused'))t=setTimeout(function(){go(i+1);},DUR);
    }
    hs.addEventListener('mouseenter',function(){hs.classList.add('paused');clearTimeout(t);});
    hs.addEventListener('mouseleave',function(){hs.classList.remove('paused');clearTimeout(t);if(!reduce)t=setTimeout(function(){go(i+1);},DUR/2);});
    var sx=null;hs.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
    hs.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)go(i+(dx<0?1:-1),true);sx=null;});
    go(0);
  });
  // scroll reveal (AOS-like) + counters + bars
  if('IntersectionObserver' in window&&!reduce){
    var auto=['section h2','section .lead','.feat>div','.prod','.plan','.step','.vs .card','details','.st','.rs>div','.dl>div','.partner','.split>img','form','.z3-adv>a','.z3-ctrl>div','.z3-cases>article','.z3-reviews>figure','.z3-badges','.z3-points>div','.z3-loop','.z3-startup','.about-glass>li','.how-c','#soluciones .pb','.cn-b>li','.cn-card','.nv-c','.of-map'];
    document.querySelectorAll('.pt').forEach(function(r){
      auto.forEach(function(sel){r.querySelectorAll(sel).forEach(function(el){
        if(el.closest('.hs')||el.hasAttribute('data-aos'))return;
        var a='fade-up';if(el.matches('.split>img,.vs .card.g'))a='fade-left';if(el.matches('.vs .card.x'))a='fade-right';if(el.matches('.partner,.z3-loop'))a='zoom';
        el.setAttribute('data-aos',a);
        var sib=el.parentNode?Array.prototype.indexOf.call(el.parentNode.children,el):0;
        if(el.matches('.feat>div,.prod,.plan,.step,.st,.rs>div,.dl>div,details,.about-glass>li,.how-c,.z3-adv>a,.z3-ctrl>div,.z3-cases>article,.z3-reviews>figure,.z3-points>div'))el.style.setProperty('--d',Math.min(sib,5)*0.08+'s');
      });});
      r.classList.add('aos');
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var rep=e.target.closest('[data-aos-repeat]');if(e.isIntersecting){e.target.classList.add('in');if(!rep)io.unobserve(e.target);}else if(rep&&e.boundingClientRect.top>0){e.target.classList.remove('in');}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    document.querySelectorAll('.pt [data-aos], .pt .bars').forEach(function(el){io.observe(el);});
    var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);
      var el=e.target,end=parseFloat(el.getAttribute('data-count')),dec=+(el.getAttribute('data-dec')||0),plain=el.hasAttribute('data-plain'),start=plain?end-40:0,t0=null;
      function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/1600,1),v=start+(end-start)*(1-Math.pow(1-p,3));el.textContent=dec?v.toFixed(dec):Math.round(v).toString();if(p<1)requestAnimationFrame(step);}
      requestAnimationFrame(step);});},{threshold:.5});
    document.querySelectorAll('.pt [data-count]').forEach(function(el){co.observe(el);});
  }else{document.querySelectorAll('.pt .bars').forEach(function(b){b.classList.add('in');});}
  // "Cómo trabajamos": en pantallas táctiles, tocar una tarjeta la activa (tocar fuera la regresa)
  if(window.matchMedia&&matchMedia('(hover: none)').matches){
    document.querySelectorAll('.pt .how-c').forEach(function(c){c.addEventListener('click',function(){var on=!c.classList.contains('on');document.querySelectorAll('.pt .how-c.on').forEach(function(x){x.classList.remove('on');});if(on)c.classList.add('on');});});
    document.addEventListener('click',function(e){if(!e.target.closest('.how-c'))document.querySelectorAll('.pt .how-c.on').forEach(function(x){x.classList.remove('on');});});
  }
  // carrusel de logos: autoplay lento por scroll, pausa en hover/toque, arrastre con mouse y dedo
  document.querySelectorAll('.pt .mq').forEach(function(mq){
    var first=mq.querySelector('ul'),paused=false,resume=null,acc=0,last=0,touch=window.matchMedia&&matchMedia('(hover: none)').matches,tick=0;
    var SPEED=reduce?0:28; // px por segundo
    function loopW(){return first.getBoundingClientRect().width;}
    function wrap(){var w=loopW();if(w&&mq.scrollLeft>=w)mq.scrollLeft-=w;else if(mq.scrollLeft<=0&&w)mq.scrollLeft+=w;}
    function hold(ms){paused=true;clearTimeout(resume);if(ms)resume=setTimeout(function(){paused=false;},ms);}
    function center(){if(!touch)return;var r=mq.getBoundingClientRect(),cx=r.left+r.width/2,best=null,bd=1e9;
      mq.querySelectorAll('li').forEach(function(li){var b=li.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;best=li;}});
      mq.querySelectorAll('li.on').forEach(function(li){if(li!==best)li.classList.remove('on');});if(best)best.classList.add('on');}
    function step(ts){var dt=last?Math.min((ts-last)/1000,.05):0;last=ts;
      if(!paused&&SPEED&&mq.getBoundingClientRect().bottom>0){acc+=SPEED*dt;var px=Math.floor(acc);if(px){acc-=px;mq.scrollLeft+=px;wrap();}}
      if(++tick%12===0)center();requestAnimationFrame(step);}
    mq.scrollLeft=1;
    mq.addEventListener('mouseenter',function(){hold(0);});
    mq.addEventListener('mouseleave',function(){paused=false;});
    mq.addEventListener('touchstart',function(){hold(0);},{passive:true});
    mq.addEventListener('touchend',function(){hold(2500);},{passive:true});
    mq.addEventListener('scroll',function(){if(paused)wrap();},{passive:true});
    var dx=null,sl=0;
    mq.addEventListener('mousedown',function(e){dx=e.clientX;sl=mq.scrollLeft;mq.classList.add('drag');e.preventDefault();});
    window.addEventListener('mousemove',function(e){if(dx===null)return;mq.scrollLeft=sl-(e.clientX-dx);wrap();});
    window.addEventListener('mouseup',function(){if(dx===null)return;dx=null;mq.classList.remove('drag');});
    requestAnimationFrame(step);
  });
  // portada ZWCAD: red de puntos de datos que reacciona al mouse
  document.querySelectorAll('.pt .zb-data').forEach(function(cv){
    var host=cv.parentNode,ctx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),pts=[],mx=-1e4,my=-1e4,run=true,vis=true;
    function size(){var r=host.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(110,W*H/9000));pts=[];for(var i=0;i<n;i++)pts.push({x:W*(.3+Math.random()*.7),y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*1.6+.8,b:Math.random()});}
    function draw(){
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){var p=pts[i];
        if(!reduce){var dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;if(d2<5200){var f=(5200-d2)/5200*.9;p.vx+=dx/Math.sqrt(d2+1)*f*.18;p.vy+=dy/Math.sqrt(d2+1)*f*.18;}
          p.vx*=.985;p.vy*=.985;if(Math.abs(p.vx)<.08)p.vx+=(Math.random()-.5)*.04;if(Math.abs(p.vy)<.08)p.vy+=(Math.random()-.5)*.04;
          p.x+=p.vx;p.y+=p.vy;if(p.x<W*.25||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;}
        for(var k=i+1;k<pts.length;k++){var q=pts[k],ex=p.x-q.x,ey=p.y-q.y,e=ex*ex+ey*ey;if(e<9000){ctx.strokeStyle='rgba(90,184,255,'+(1-e/9000)*.35+')';ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}
        var near=(p.x-mx)*(p.x-mx)+(p.y-my)*(p.y-my)<32000;
        ctx.fillStyle=near?'rgba(155,230,255,.95)':'rgba(90,184,255,'+(.45+p.b*.4)+')';ctx.beginPath();ctx.arc(p.x,p.y,near?p.r+1:p.r,0,6.283);ctx.fill();}
      if(mx>0){for(var t=0;t<pts.length;t++){var a=pts[t],gx=a.x-mx,gy=a.y-my,g=gx*gx+gy*gy;if(g<32000){ctx.strokeStyle='rgba(60,240,200,'+(1-g/32000)*.6+')';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(mx,my);ctx.stroke();}}}
      if(run&&vis&&!reduce)requestAnimationFrame(draw);}
    host.addEventListener('mousemove',function(e){var r=host.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;});
    host.addEventListener('mouseleave',function(){mx=my=-1e4;});
    host.addEventListener('touchmove',function(e){var r=host.getBoundingClientRect(),t=e.touches[0];mx=t.clientX-r.left;my=t.clientY-r.top;},{passive:true});
    host.addEventListener('touchend',function(){mx=my=-1e4;},{passive:true});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){var was=vis;vis=es[0].isIntersecting&&!host.closest('[hidden]');if(vis&&!was&&!reduce)requestAnimationFrame(draw);}).observe(host);
    window.addEventListener('resize',function(){size();if(reduce)draw();});
    size();requestAnimationFrame(draw);
    if('ResizeObserver' in window)new ResizeObserver(function(){var r=host.getBoundingClientRect();if(r.width&&(Math.abs(r.width-W)>2||Math.abs(r.height-H)>2||!pts.length)){size();vis=true;requestAnimationFrame(draw);}}).observe(host);
  });
  // videos de YouTube: el reproductor solo se carga al hacer clic
  document.querySelectorAll('.pt .vd-frame').forEach(function(f){
    var b=f.querySelector('.vd-play');if(!b)return;
    b.addEventListener('click',function(){var id=f.getAttribute('data-yt');
      if(document.querySelector('[data-page]')){if(!f.querySelector('.vd-msg')){var m=document.createElement('div');m.className='vd-msg';m.textContent='Vista previa: el video se reproduce aquí mismo en el sitio publicado.';f.appendChild(m);}return;}
      var i=document.createElement('iframe');
      i.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&modestbranding=1'+(f.getAttribute('data-start')?'&start='+f.getAttribute('data-start'):'');i.title=b.getAttribute('aria-label');
      i.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';i.allowFullscreen=true;f.innerHTML='';f.appendChild(i);
      track('video_play',{video:id});});
  });
  // acordeón con medios (ZWCAD): avanza solo, pausa al pasar el mouse
  document.querySelectorAll('.pt [data-ac]').forEach(function(ac){
    var items=ac.querySelectorAll('.ac-i'),mm=ac.querySelectorAll('.ac-m'),cur=0,t=null,DUR=6000,seen=false,nil={classList:{add:function(){},remove:function(){}},querySelector:function(){return null;}};
    var media=mm.length>1?mm:[].map.call(items,function(){return nil;});
    ac.style.setProperty('--acdur',DUR/1000+'s');
    function vid(k,play){var v=media[k]&&media[k].querySelector('video');if(!v)return;if(play){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){});}else{v.pause();}}
    function go(k,user){items[cur].classList.remove('on');media[cur].classList.remove('on');items[cur].querySelector('.ac-h').setAttribute('aria-expanded','false');vid(cur,false);
      cur=(k+items.length)%items.length;var it=items[cur];it.classList.remove('on');void it.offsetWidth;it.classList.add('on');media[cur].classList.add('on');it.querySelector('.ac-h').setAttribute('aria-expanded','true');vid(cur,true);
      clearTimeout(t);if(!reduce&&!ac.classList.contains('paused')&&seen)t=setTimeout(function(){go(cur+1);},DUR);}
    items.forEach(function(it,k){it.querySelector('.ac-h').addEventListener('click',function(){go(k,true);});});
    ac.addEventListener('mouseenter',function(){ac.classList.add('paused');clearTimeout(t);});
    ac.addEventListener('mouseleave',function(){ac.classList.remove('paused');clearTimeout(t);if(!reduce&&seen)t=setTimeout(function(){go(cur+1);},DUR/2);});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!seen){seen=true;go(cur);}else if(!v){clearTimeout(t);}else if(v&&!t){go(cur);}},{threshold:.35}).observe(ac);
  });
  // funciones ZWCAD: chips, video visible se reproduce, clic abre vista ampliada
  document.querySelectorAll('.pt .fx').forEach(function(sec){
    function playVisible(){sec.querySelectorAll('.fx-tab').forEach(function(t){t.querySelectorAll('.fx-p').forEach(function(p){var v=p.querySelector('video');if(!v)return;
      if(!t.hidden&&!p.hidden&&inView){v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){});}else v.pause();});});}
    var inView=false;
    sec.querySelectorAll('.fx-tab').forEach(function(t){t.querySelectorAll('.fx-chip').forEach(function(c){c.addEventListener('click',function(){var i=c.getAttribute('data-i');
      t.querySelectorAll('.fx-chip').forEach(function(x){var on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);});
      t.querySelectorAll('.fx-p').forEach(function(p){var on=p.getAttribute('data-i')===i;p.hidden=!on;p.classList.toggle('on',on);});
      c.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});playVisible();});});});
    sec.querySelectorAll('.fx-tabs button').forEach(function(b){b.addEventListener('click',function(){setTimeout(playVisible,0);});});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){inView=es[0].isIntersecting;playVisible();},{threshold:.25}).observe(sec);
  });
  var lb=document.querySelector('.pt .fx-lb');
  if(lb){var lbIn=lb.querySelector('.fx-lb-in'),last=null;
    function closeLb(){lb.hidden=true;lbIn.innerHTML='';document.documentElement.style.overflow='';if(last)last.focus();}
    document.querySelectorAll('.pt .fx-media').forEach(function(m){m.addEventListener('click',function(){last=m;var v=m.querySelector('video'),im=m.querySelector('img'),n;
      if(v){n=document.createElement('video');n.src=v.currentSrc||v.src;n.controls=true;n.autoplay=true;n.loop=true;n.muted=true;n.playsInline=true;n.currentTime=v.currentTime||0;}
      else{n=document.createElement('img');n.src=im.src;n.alt=im.alt;}
      lbIn.innerHTML='';lbIn.appendChild(n);lb.hidden=false;document.documentElement.style.overflow='hidden';lb.querySelector('.fx-lb-x').focus();track('feature_zoom',{feature:m.getAttribute('aria-label')});});});
    lb.querySelector('.fx-lb-x').addEventListener('click',closeLb);
    lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!lb.hidden)closeLb();});
  }
  // planes: selector Standalone / Red
  document.querySelectorAll('.pt [data-lic-wrap]').forEach(function(w){
    var bs=w.querySelectorAll('.lic-sw button');
    function fmt(n){return '$'+Number(n).toLocaleString('es-MX');}
    function ax(){var inf=w.querySelector('.lic-info'),ab=w.querySelector('.lic-sw button.on');if(inf&&ab){var ir=inf.getBoundingClientRect(),br=ab.getBoundingClientRect();if(ir.width)inf.style.setProperty('--ax',(br.left+br.width/2-ir.left)+'px');}}
    addEventListener('resize',ax);addEventListener('hashchange',function(){setTimeout(ax,80);});if('IntersectionObserver' in window)new IntersectionObserver(ax).observe(w);
    function set(t){
      bs.forEach(function(b){var on=b.getAttribute('data-lic')===t;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);});
      w.querySelectorAll('.lic-info p').forEach(function(p){p.hidden=p.getAttribute('data-for')!==t;});
      ax();
      var lbl=t==='net'?'Red (flotante)':'Standalone';
      w.querySelectorAll('.plan[data-sa]').forEach(function(c){var v=t==='net'&&c.getAttribute('data-net')?c.getAttribute('data-net'):c.getAttribute('data-sa');
        var a=c.querySelector('.lic-amt');a.textContent=fmt(v);a.classList.remove('bump');void a.offsetWidth;a.classList.add('bump');setTimeout(function(){a.classList.remove('bump');},350);
        c.querySelector('.lic-lbl').textContent=lbl;
        var go=c.querySelector('.lic-go');go.href=link('Hola ProTech, quiero '+c.getAttribute('data-name')+' con licencia '+lbl+' ('+fmt(v)+' MXN + IVA).');});
    }
    bs.forEach(function(b){b.addEventListener('click',function(){set(b.getAttribute('data-lic'));});});
  });
  // menú flotante de secciones con resaltado de la sección actual
  document.querySelectorAll('.pt .pnav').forEach(function(nav){
    var page=nav.closest('[data-page]')||document,links=[].slice.call(nav.querySelectorAll('.pnav-l a')),
        secs=links.map(function(a){return page.querySelector(a.getAttribute('href'));}),hero=page.querySelector('.zb, .z3-hero, .phero, .hs'),cur=-1;
    function vis(){return !nav.closest('[hidden]');}
    function upd(){
      if(!vis())return;
      var h=hero?hero.getBoundingClientRect().bottom:0,show=h<80;
      nav.classList.toggle('show',show);document.documentElement.classList.toggle('pnav-show',show);
      var y=innerHeight*.35,k=-1;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=y)k=i;});
      if(k!==cur){cur=k;links.forEach(function(a,i){a.classList.toggle('on',i===k);if(i===k)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
        if(k>=0){var l=links[k],box=l.parentNode;box.scrollTo({left:l.offsetLeft-box.clientWidth/2+l.clientWidth/2,behavior:reduce?'auto':'smooth'});}}
    }
    links.forEach(function(a,i){a.addEventListener('click',function(e){var s=secs[i];if(!s)return;e.preventDefault();s.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});});});
    nav.querySelector('.pnav-b').addEventListener('click',function(e){var s=secs[0];if(s){e.preventDefault();s.scrollIntoView({behavior:reduce?'auto':'smooth'});}});
    addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);addEventListener('hashchange',function(){cur=-1;document.documentElement.classList.remove('pnav-show');setTimeout(upd,60);});upd();
  });
  // misión, visión y valores: la tarjeta activa se expande (hover, foco o toque)
  document.querySelectorAll('.pt .mv-g').forEach(function(g){
    var cs=g.querySelectorAll('.mv-c');
    function act(c){cs.forEach(function(x){x.classList.toggle('on',x===c);});}
    cs.forEach(function(c){c.addEventListener('mouseenter',function(){act(c);});c.addEventListener('focus',function(){act(c);});c.addEventListener('click',function(){act(c);});});
  });
  // mapa de oficinas: en el sitio publicado se carga Google Maps al acercarse; en la vista previa queda la tarjeta
  document.querySelectorAll('.pt .of-map[data-map]').forEach(function(a){
    if(document.querySelector('[data-page]'))return;
    function load(){var w=document.createElement('div');w.className='of-map of-map-live';
      var f=document.createElement('iframe');f.src='https://www.google.com/maps?q='+encodeURIComponent(a.getAttribute('data-map'))+'&z=16&output=embed';
      f.title='Mapa de oficinas ProTech en Querétaro';f.loading='lazy';f.referrerPolicy='no-referrer-when-downgrade';f.setAttribute('allowfullscreen','');
      var l=document.createElement('a');l.className='of-map-open';l.href=a.href;l.target='_blank';l.rel='noopener';l.textContent='Abrir en Google Maps →';
      w.appendChild(f);w.appendChild(l);a.replaceWith(w);}
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();load();}},{rootMargin:'300px'});io.observe(a);}else load();
  });
  // productos del inicio: carrusel con pestañas, flechas, puntos y deslizamiento táctil
  document.querySelectorAll('.pt [data-pc]').forEach(function(c){
    var tr=c.querySelector('.pc-tr'),ss=[].slice.call(c.querySelectorAll('.pc-s')),tabs=[].slice.call(c.querySelectorAll('.pc-tab')),
        dots=[].slice.call(c.querySelectorAll('.pc-dots span')),i=0,n=ss.length;
    function go(k){i=(k+n)%n;tr.style.transform='translateX('+(-100*i)+'%)';
      ss.forEach(function(s,x){s.classList.toggle('on',x===i);s.setAttribute('aria-hidden',x===i?'false':'true');s.querySelectorAll('a,button').forEach(function(e){e.tabIndex=x===i?0:-1;});});
      tabs.forEach(function(t,x){t.classList.toggle('on',x===i);t.setAttribute('aria-selected',x===i);});
      dots.forEach(function(d,x){d.classList.toggle('on',x===i);});}
    tabs.forEach(function(t,x){t.addEventListener('click',function(){go(x);});});
    c.querySelectorAll('.pc-ar').forEach(function(b){b.addEventListener('click',function(){go(i+ +b.dataset.d);});});
    var x0=null,y0=0;c.querySelector('.pc-vp').addEventListener('touchstart',function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
    c.querySelector('.pc-vp').addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))go(i+(dx<0?1:-1));x0=null;});
    go(0);
  });
  // comparación: carrera animada en bucle (ZWCAD termina primero en proporción a los resultados)
  document.querySelectorAll('.pt .sp2-race').forEach(function(c){
    var r=parseFloat(c.getAttribute('data-r'))||2,z=c.querySelector('.z'),o=c.querySelector('.o'),zu=z.querySelector('u'),ou=o.querySelector('u'),num=c.querySelector('.sp2-h b'),fin0=num.textContent,dec=/\./.test(fin0)?2:1,raf,tm,on=false,base=1100;
    function show(pz){num.textContent=pz>=1?fin0:(1+(r-1)*pz).toFixed(dec)+'x';}
    function fin(){show(1);zu.style.width='100%';ou.style.width='100%';z.classList.add('done');o.classList.add('done');}
    function run(){cancelAnimationFrame(raf);clearTimeout(tm);z.classList.remove('done');o.classList.remove('done');c.classList.remove('pop');
      if(reduce){fin();return;}
      var t0=performance.now(),tz=base,to=base*r;
      (function step(t){var e=t-t0,pz=Math.min(1,e/tz),po=Math.min(1,e/to);
        zu.style.width=(pz*100)+'%';ou.style.width=(po*100)+'%';show(pz);
        if(pz>=1&&!z.classList.contains('done')){z.classList.add('done');c.classList.add('pop');}
        if(po>=1){o.classList.add('done');if(on)tm=setTimeout(run,4000);return;}
        raf=requestAnimationFrame(step);})(t0);}
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){on=e.isIntersecting;if(on)run();else{cancelAnimationFrame(raf);clearTimeout(tm);}});},{threshold:.3}).observe(c);}else fin();
  });
  document.querySelectorAll('.pt .sp2-hw').forEach(function(h){
    if(!('IntersectionObserver' in window)){h.classList.add('go');return;}
    var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){h.classList.add('go');io.disconnect();}},{threshold:.4});io.observe(h);
  });
  // banner ZW3D: el modelo y las etiquetas se mueven en profundidad siguiendo al mouse
  document.querySelectorAll('.pt .z3-hero').forEach(function(h){
    if(reduce||!matchMedia('(hover:hover)').matches)return;
    var raf;
    h.addEventListener('mousemove',function(e){var r=h.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){h.style.setProperty('--mx',((x-.5)*2).toFixed(3));h.style.setProperty('--my',((y-.5)*2).toFixed(3));h.style.setProperty('--lx',(x*100).toFixed(1)+'%');h.style.setProperty('--ly',(y*100).toFixed(1)+'%');});});
    h.addEventListener('mouseenter',function(){h.classList.add('hov');});
    h.addEventListener('mouseleave',function(){h.classList.remove('hov');h.style.setProperty('--mx',0);h.style.setProperty('--my',0);});
  });
  // video de comparación: se reproduce (sin sonido) solo mientras está en pantalla
  document.querySelectorAll('.pt .sp2-vf video').forEach(function(v){
    if(!('IntersectionObserver' in window)||reduce)return;
    new IntersectionObserver(function(es){if(es[0].isIntersecting){v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){});}else v.pause();},{threshold:.4}).observe(v);
  });
  // video principal: oculta el botón flotante de WhatsApp mientras el video está en pantalla
  document.querySelectorAll('.pt .vd-big').forEach(function(v){
    if(!('IntersectionObserver' in window))return;
    new IntersectionObserver(function(es){document.documentElement.classList.toggle('vd-on',es[0].isIntersecting&&!v.closest('[hidden]'));},{threshold:.25}).observe(v);
    addEventListener('hashchange',function(){document.documentElement.classList.remove('vd-on');});
  });
  // productos del inicio: el video de la tarjeta visible se reproduce solo cuando la sección está en pantalla
  document.querySelectorAll('.pt [data-pc]').forEach(function(c){
    var vis=false;function sync(){c.querySelectorAll('.pc-s').forEach(function(s){s.querySelectorAll('video').forEach(function(v){if(vis&&s.classList.contains('on')&&!c.closest('[hidden]')&&v.offsetParent!==null){v.preload='auto';var r=v.play();if(r&&r.catch)r.catch(function(){});}else v.pause();});});}
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync();},{threshold:.3}).observe(c);
    new MutationObserver(sync).observe(c,{subtree:true,attributes:true,attributeFilter:['class']});
  });
  // formulario de cotización en 2 pasos (datos + calificación BANT) -> cotizacion.php -> Odoo
  (function(){
    var forms=root.querySelectorAll('form[data-lead]');if(!forms.length)return;
    var q=new URLSearchParams(location.search),UTM=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'],saved={};
    try{saved=JSON.parse(localStorage.getItem('pt_utm')||'{}');if(!saved.t||Date.now()-saved.t>30*864e5)saved={};}catch(e){saved={};}
    if(UTM.some(function(k){return q.get(k);})){saved={t:Date.now()};UTM.forEach(function(k){if(q.get(k))saved[k]=q.get(k).slice(0,200);});try{localStorage.setItem('pt_utm',JSON.stringify(saved));}catch(e){}}
    var MSG={nombre:ERR.nombre,empresa:ERR.empresa,whatsapp:ERR.whatsapp,correo:ERR.correo,producto:'Elige qué te interesa.',estado:'Elige tu estado.',licencias:'Elige cuántas licencias necesitas.',captcha:'Confirma que no eres un robot.'};
    var tsLoaded=false;
    forms.forEach(function(form){
      var wrap=form.closest('[data-lead-wrap]'),p2=wrap.querySelector('[data-paso2]'),ok=wrap.querySelector('[data-fok]'),err=form.querySelector('[data-ferr]');
      var demo=!form.getAttribute('action');
      UTM.forEach(function(k){if(form[k])form[k].value=saved[k]||'';});
      form.t0.value=String(Date.now());
      form.whatsapp.addEventListener('input',function(){form.whatsapp.value=telFmt(telDig(form.whatsapp.value));});
      var ts=form.querySelector('[data-ts]'),tsKey=ts&&ts.getAttribute('data-sitekey');
      if(tsKey){var draw=function(){window.turnstile.render(ts,{sitekey:tsKey,language:'es',theme:'light'});};
        if(window.turnstile)draw();else{(window.ptTsQ=window.ptTsQ||[]).push(draw);if(!tsLoaded){tsLoaded=true;window.ptTs=function(){window.ptTsQ.forEach(function(f){f();});};var sc=document.createElement('script');sc.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=ptTs&render=explicit';sc.async=true;document.head.appendChild(sc);}}}
      else if(ts)ts.hidden=true;
      function post(fd){
        if(demo)return new Promise(function(r){setTimeout(function(){r({ok:true,ref:'demo',sig:''});},500);});
        return fetch(form.action,{method:'POST',body:fd,headers:{'Accept':'application/json'}}).then(function(r){return r.json().catch(function(){return{ok:false};});});
      }
      function showOk(){p2.hidden=true;form.hidden=true;ok.hidden=false;ok.focus();}
      function mark(sl){sl.classList.toggle('has-v',!!sl.value);sl.classList.toggle('no-v',!sl.value);}
      [].forEach.call(p2.querySelectorAll('select'),function(sl){mark(sl);sl.addEventListener('change',function(){mark(sl);});});
      [].forEach.call(form.querySelectorAll('input,select'),function(i){i.addEventListener('change',function(){i.removeAttribute('aria-invalid');if(i.name==='licencias')form.querySelector('.chips').classList.remove('bad');});});
      form.addEventListener('submit',function(e){
        e.preventDefault();err.hidden=true;var bad=[];
        if(!nameOk(form.nombre.value))bad.push('nombre');
        if(!txtOk(form.empresa.value,2))bad.push('empresa');
        if(!telOk(telDig(form.whatsapp.value)))bad.push('whatsapp');
        if(!mailOk(form.correo.value))bad.push('correo');
        if(!form.producto.value)bad.push('producto');
        if(!form.estado.value)bad.push('estado');
        if(!form.querySelector('[name=licencias]:checked'))bad.push('licencias');
        if(tsKey&&!(form['cf-turnstile-response']&&form['cf-turnstile-response'].value))bad.push('captcha');
        form.querySelector('.chips').classList.toggle('bad',bad.indexOf('licencias')>-1);
        if(bad.length){
          bad.forEach(function(n){if(form[n]&&form[n].setAttribute)form[n].setAttribute('aria-invalid','true');});
          var first=form[bad[0]];if(first&&first.focus)first.focus();else if(bad[0]==='licencias')form.querySelector('[name=licencias]').focus();
          err.innerHTML=bad.map(function(n){return MSG[n];}).join('<br>');err.hidden=false;return;
        }
        var btn=form.querySelector('button[type="submit"]');btn.disabled=true;btn.textContent='Enviando…';
        post(new FormData(form)).then(function(res){
          if(!res.ok)throw new Error(res.error||'send');
          track('generate_lead',{form:form.getAttribute('data-origen')||'cotizacion',producto:form.producto.value});
          form.hidden=true;
          if(!res.ref)return showOk();
          p2.dataset.ref=res.ref;p2.dataset.sig=res.sig||'';p2.hidden=false;p2.focus({preventScroll:true});
          var top=wrap.getBoundingClientRect().top;if(top<70||top>innerHeight*.6)wrap.scrollIntoView({behavior:'smooth',block:'start'});
        }).catch(function(){
          btn.disabled=false;btn.textContent='Solicitar cotización';
          if(window.turnstile&&tsKey)window.turnstile.reset();
          err.innerHTML='No pudimos enviar tus datos. Escríbenos por <a href="'+link('Hola ProTech, quiero una cotización.')+'" target="_blank" rel="noopener">WhatsApp</a> o llama al <a href="tel:+524429494873">442 949 4873</a>.';err.hidden=false;
        });
      });
      p2.addEventListener('submit',function(e){
        e.preventDefault();var e2=p2.querySelector('[data-ferr2]'),miss=[].filter.call(p2.querySelectorAll('select'),function(s){s.toggleAttribute('aria-invalid',!s.value);return !s.value;});
        if(miss.length){miss[0].focus();e2.textContent='Responde las 4 preguntas para preparar tu cotización.';e2.hidden=false;return;}e2.hidden=true;var fd=new FormData(p2);fd.append('paso','2');fd.append('ref',p2.dataset.ref||'');fd.append('sig',p2.dataset.sig||'');
        var b=p2.querySelector('button[type="submit"]');b.disabled=true;b.textContent='Enviando…';
        track('paso2',{accion:'enviar'});post(fd).catch(function(){}).then(showOk);
      });
    });
  })();
  // videos del inicio: YouTube solo se carga al dar clic (página ligera)
  root.querySelectorAll('.vd').forEach(function(sec){
    var pl=sec.querySelector('.vd-pl');if(!pl)return;
    var yl=sec.querySelector('[data-vy]');
    function embed(id){var o=/^https?:/.test(location.protocol)&&location.origin!=='null'?'&origin='+encodeURIComponent(location.origin):'';
      pl.innerHTML='<iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1'+o+'" title="Video de ProTech" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';track('video_play',{video:id});}
    function ylink(id){if(yl)yl.href='https://www.youtube.com/watch?v='+id;}
    pl.addEventListener('click',function(e){if(e.target.closest('.vd-cover'))embed(pl.getAttribute('data-yt'));});
    sec.querySelectorAll('.vd-it').forEach(function(b){b.addEventListener('click',function(){
      var id=b.getAttribute('data-yt');pl.setAttribute('data-yt',id);
      sec.querySelectorAll('.vd-it').forEach(function(x){x.classList.toggle('on',x===b);});
      sec.querySelector('[data-vk]').textContent=b.getAttribute('data-k');sec.querySelector('[data-vt]').textContent=b.getAttribute('data-t');sec.querySelector('[data-vd]').textContent=b.getAttribute('data-d');ylink(id);
      embed(id);
      if(innerWidth<=960){var t=pl.getBoundingClientRect().top;if(t<70||t>innerHeight*.5)pl.scrollIntoView({behavior:'smooth',block:'center'});}
    });});
  });
  // franja de asesoría del pie: se oculta donde ya hay formulario de cotización; mide la industria elegida
  (function(){var band=root.querySelector('.band-cta');if(!band)return;
    band.querySelectorAll('[data-ind]').forEach(function(a){a.addEventListener('click',function(){track('cta_industria',{industria:a.getAttribute('data-ind')});});});
    function upd(){var on=[].some.call(root.querySelectorAll('[data-lead-wrap],[data-no-band]'),function(w){return w.offsetParent!==null;});band.classList.toggle('bc-off',on);}
    setTimeout(upd,0);addEventListener('load',upd);addEventListener('hashchange',function(){setTimeout(upd,30);});})();
  // centro de descargas: datos antes de descargar (se recuerdan en este navegador) -> lead en Odoo -> enlace
  (function(){
    var sec=root.querySelector('[data-dl]'),m=root.querySelector('[data-dlm]');if(!sec||!m)return;
    var cfg={};try{cfg=JSON.parse(sec.getAttribute('data-dl'));}catch(e){}
    var f=m.querySelector('[data-dlm-f]'),ok=m.querySelector('[data-dlm-ok]'),err=f.querySelector('[data-ferr]'),demo=!f.getAttribute('action'),cur='',last=null,KEY='pt_dl_lead';
    sec.querySelectorAll('.dlc-seg button').forEach(function(b){b.addEventListener('click',function(){b.parentNode.querySelectorAll('button').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});});});
    var q=new URLSearchParams(location.search),saved={};try{saved=JSON.parse(localStorage.getItem('pt_utm')||'{}');}catch(e){}
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'].forEach(function(k){if(f[k])f[k].value=q.get(k)||saved[k]||'';});
    f.whatsapp.addEventListener('input',function(){f.whatsapp.value=telFmt(telDig(f.whatsapp.value));});
    function known(){try{return !!localStorage.getItem(KEY);}catch(e){return false;}}
    function showOk(){var url=(cfg.links||{})[cur]||'',name=(cfg.names||{})[cur]||'';
      f.hidden=true;ok.hidden=false;m.querySelector('[data-dlm-p2]').textContent=name;
      var a=m.querySelector('[data-dlm-link]'),pend=m.querySelector('[data-dlm-pend]');
      if(url){a.hidden=false;a.href=url;pend.hidden=true;}else{a.hidden=true;pend.hidden=false;}
      track('file_download',{producto:name});ok.focus();}
    function open(k){cur=k;last=document.activeElement;var name=(cfg.names||{})[k]||'';
      m.querySelector('[data-dlm-p]').textContent=name;f.producto.value=name;f.origen.value='Centro de descargas · '+name;f.t0.value=String(Date.now());
      err.hidden=true;m.hidden=false;document.documentElement.style.overflow='hidden';
      if(known()){showOk();}else{f.hidden=false;ok.hidden=true;setTimeout(function(){f.nombre.focus();},60);}
      track('download_intent',{producto:name});}
    function close(){m.hidden=true;document.documentElement.style.overflow='';if(last&&last.focus)last.focus();}
    root.querySelectorAll('[data-dl-open]').forEach(function(b){b.addEventListener('click',function(){
      var k=b.getAttribute('data-k');if(!k){var on=b.closest('.dlc,.dlx-nlm').querySelector('.dlc-seg .on');k=on&&on.getAttribute('data-k');}open(k);});});
    m.querySelectorAll('[data-dlm-x]').forEach(function(x){x.addEventListener('click',close);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)close();});
    f.addEventListener('submit',function(e){
      e.preventDefault();err.hidden=true;var bad=[];
      if(!nameOk(f.nombre.value))bad.push(['nombre',ERR.nombre]);
      if(!mailOk(f.correo.value))bad.push(['correo',ERR.correo]);
      if(!telOk(telDig(f.whatsapp.value)))bad.push(['whatsapp',ERR.whatsapp]);
      if(!f.estado.value)bad.push(['estado',ERR.estado]);
      if(!txtOk(f.empresa.value,2))bad.push(['empresa',ERR.empresa]);
      f.querySelectorAll('input,select').forEach(function(i){i.removeAttribute('aria-invalid');});
      if(bad.length){bad.forEach(function(b){f[b[0]].setAttribute('aria-invalid','true');});f[bad[0][0]].focus();err.innerHTML=bad.map(function(b){return b[1];}).join('<br>');err.hidden=false;return;}
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Preparando tu descarga…';
      var p=demo?new Promise(function(r){setTimeout(function(){r({ok:true});},500);}):fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}}).then(function(r){return r.json().catch(function(){return{ok:false};});});
      p.then(function(res){if(!res.ok)throw 0;try{localStorage.setItem(KEY,'1');}catch(e){}track('generate_lead',{form:'descarga',producto:f.producto.value});showOk();})
       .catch(function(){err.innerHTML='No pudimos registrar tus datos. Escríbenos por <a href="'+link('Hola ProTech, quiero descargar '+f.producto.value+'.')+'" target="_blank" rel="noopener">WhatsApp</a> y te enviamos el enlace.';err.hidden=false;})
       .then(function(){btn.disabled=false;btn.textContent='Descargar ahora';});
    });
  })();
  // soporte técnico (clientes): soporte.php -> correo a soporte@protechmexico.com
  root.querySelectorAll('form[data-sup]').forEach(function(f){
    var card=f.parentNode,ok=card.querySelector('[data-sup-ok]'),err=f.querySelector('[data-ferr]'),demo=!f.getAttribute('action');
    f.t0.value=String(Date.now());
    f.whatsapp.addEventListener('input',function(){f.whatsapp.value=telFmt(telDig(f.whatsapp.value));});
    f.querySelectorAll('input,select,textarea').forEach(function(i){i.addEventListener('change',function(){i.removeAttribute('aria-invalid');});});
    f.addEventListener('submit',function(e){
      e.preventDefault();err.hidden=true;var bad=[];
      if(!nameOk(f.nombre.value))bad.push('nombre');
      if(!txtOk(f.empresa.value,2))bad.push('empresa');
      if(!mailOk(f.correo.value))bad.push('correo');
      if(!telOk(telDig(f.whatsapp.value)))bad.push('whatsapp');
      if(!f.producto.value)bad.push('producto');
      if(!f.tipo_sol.value)bad.push('tipo_sol');
      if(!txtOk(f.mensaje.value,15))bad.push('mensaje');
      if(bad.length){bad.forEach(function(n){f[n].setAttribute('aria-invalid','true');});f[bad[0]].focus();err.innerHTML=bad.map(function(n){return ERR[n];}).join('<br>');err.hidden=false;return;}
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Enviando…';
      var p=demo?new Promise(function(r){setTimeout(function(){r({ok:true,folio:'PT-DEMO'});},500);}):fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}}).then(function(r){return r.json().catch(function(){return{ok:false};});});
      p.then(function(res){if(!res.ok)throw 0;track('soporte_solicitud',{producto:f.producto.value,tipo:f.tipo_sol.value});
        var fo=ok.querySelector('[data-sup-fol]');if(res.folio){fo.textContent='Folio: '+res.folio;fo.hidden=false;}
        f.hidden=true;ok.hidden=false;ok.focus({preventScroll:true});var t=card.getBoundingClientRect().top;if(t<70||t>innerHeight*.6)card.scrollIntoView({behavior:'smooth',block:'start'});})
       .catch(function(){btn.disabled=false;btn.textContent='Enviar solicitud';err.innerHTML='No pudimos enviar tu solicitud. Llámanos al <a href="tel:+524429494873">442 949 4873</a> o escribe a <a href="mailto:soporte@protechmexico.com">soporte@protechmexico.com</a>.';err.hidden=false;});
    });
  });
  // soporte técnico desplegable: se abre solo si llegan con #soporte-tecnico
  root.querySelectorAll('[data-sup-d]').forEach(function(d){
    function chk(){if(location.hash==='#soporte-tecnico'){d.open=true;setTimeout(function(){d.scrollIntoView({block:'start'});},40);}}
    chk();addEventListener('hashchange',chk);
    d.addEventListener('toggle',function(){if(d.open)track('soporte_abrir',{});});
  });
  // licencia de evaluación especial (desde preguntas frecuentes): ventana con formulario -> lead en Odoo
  (function(){
    var m=root.querySelector('[data-evm]');if(!m)return;
    var f=m.querySelector('[data-evm-f]'),ok=m.querySelector('[data-evm-ok]'),err=f.querySelector('[data-ferr]'),demo=!f.getAttribute('action'),last=null;
    var q=new URLSearchParams(location.search),saved={};try{saved=JSON.parse(localStorage.getItem('pt_utm')||'{}');}catch(e){}
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid'].forEach(function(k){if(f[k])f[k].value=q.get(k)||saved[k]||'';});
    f.whatsapp.addEventListener('input',function(){f.whatsapp.value=telFmt(telDig(f.whatsapp.value));});
    function open(){last=document.activeElement;f.t0.value=String(Date.now());err.hidden=true;m.hidden=false;document.documentElement.style.overflow='hidden';
      if(ok.hidden){f.hidden=false;setTimeout(function(){f.nombre.focus();},60);}track('evaluacion_intent',{});}
    function close(){m.hidden=true;document.documentElement.style.overflow='';if(last&&last.focus)last.focus();}
    root.querySelectorAll('[data-evm-open]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();open();});});
    m.querySelectorAll('[data-evm-x]').forEach(function(x){x.addEventListener('click',close);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)close();});
    f.addEventListener('submit',function(e){
      e.preventDefault();err.hidden=true;var bad=[];
      f.querySelectorAll('input,select,textarea').forEach(function(i){i.removeAttribute('aria-invalid');});
      if(!nameOk(f.nombre.value))bad.push(['nombre',ERR.nombre]);
      if(!txtOk(f.empresa.value,2))bad.push(['empresa',ERR.empresa]);
      if(!mailOk(f.correo.value))bad.push(['correo',ERR.correo]);
      if(!telOk(telDig(f.whatsapp.value)))bad.push(['whatsapp',ERR.whatsapp]);
      if(!f.estado.value)bad.push(['estado',ERR.estado]);
      if(!f.producto.value)bad.push(['producto',ERR.producto]);
      if(!txtOk(f.interes.value,10))bad.push(['interes','Cuéntanos qué necesitas evaluar.']);
      if(bad.length){bad.forEach(function(b){f[b[0]].setAttribute('aria-invalid','true');});f[bad[0][0]].focus();err.innerHTML=bad.map(function(b){return b[1];}).join('<br>');err.hidden=false;return;}
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Enviando…';
      var p=demo?new Promise(function(r){setTimeout(function(){r({ok:true});},500);}):fetch(f.action,{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'}}).then(function(r){return r.json().catch(function(){return{ok:false};});});
      p.then(function(res){if(!res.ok)throw 0;track('generate_lead',{form:'evaluacion',producto:f.producto.value});f.hidden=true;ok.hidden=false;ok.focus();})
       .catch(function(){btn.disabled=false;btn.textContent='Enviar solicitud';err.innerHTML='No pudimos enviar tu solicitud. Escríbenos por <a href="'+link('Hola ProTech, necesito una licencia de evaluación especial.')+'" target="_blank" rel="noopener">WhatsApp</a>.';err.hidden=false;});
    });
  })();
  // single-file preview: hash router
  var pages=root.querySelectorAll('[data-page]');
  if(pages.length>1){
    function show(){
      var h=(location.hash||'#inicio').slice(1),pg=root.querySelector('[data-page="'+h+'"]'),target=null;
      if(!pg){target=document.getElementById(h);pg=target?target.closest('[data-page]'):null;}
      if(!pg)pg=root.querySelector('[data-page="inicio"]');
      pages.forEach(function(p){p.hidden=p!==pg;});
      root.querySelectorAll('.menu a').forEach(function(a){if(a.getAttribute('href')==='#'+pg.getAttribute('data-page'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
      nav.classList.remove('mopen');root.querySelectorAll('.dd.open').forEach(function(x){x.classList.remove('open');});
      if(target)target.scrollIntoView();else window.scrollTo(0,0);
      pg.querySelectorAll('[data-aos]:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.classList.add('in');});
      document.title=pg.getAttribute('data-title')||document.title;
    }
    window.addEventListener('hashchange',show);show();
  }
})();
