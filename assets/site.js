(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* theme */
  var themeBtn = document.getElementById('theme');
  function paintTheme() {
    if (themeBtn) themeBtn.innerHTML = '<i class="ti ti-' + (root.dataset.theme === 'light' ? 'moon' : 'sun') + '" aria-hidden="true"></i>';
  }
  paintTheme();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    set('mo-theme', root.dataset.theme);
    paintTheme();
    if (window.__heroColors) window.__heroColors();
  });

  /* language: Turkish is in the markup, English in data-en */
  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  nodes.forEach(function (n) { n.dataset.tr = n.textContent; });
  var attrNodes = Array.prototype.slice.call(document.querySelectorAll('[data-en-label]'));
  attrNodes.forEach(function (n) { n.dataset.trLabel = n.getAttribute('aria-label'); });
  function setLang(l) {
    root.lang = l;
    nodes.forEach(function (n) { n.textContent = l === 'en' ? n.dataset.en : n.dataset.tr; });
    attrNodes.forEach(function (n) { n.setAttribute('aria-label', l === 'en' ? n.dataset.enLabel : n.dataset.trLabel); });
    document.querySelectorAll('[data-tip-en]').forEach(function (n) { if (!n.dataset.tipTr) n.dataset.tipTr = n.dataset.tip; n.dataset.tip = l === 'en' ? n.dataset.tipEn : n.dataset.tipTr; });
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); });
    var t = document.querySelector('meta[name=title-en]');
    if (t) document.title = l === 'en' ? t.content : document.querySelector('meta[name=title-tr]').content;
    document.querySelectorAll('[data-show]').forEach(function (n) { n.hidden = n.dataset.show !== l; });
    set('mo-lang', l);
    if (window.__typeRestart) window.__typeRestart();
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.l); });
  });
  setLang(get('mo-lang') === 'en' ? 'en' : 'tr');

  /* mobile menu */
  var mb = document.getElementById('menu'), nav = document.getElementById('nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', String(open));
    mb.innerHTML = '<i class="ti ti-' + (open ? 'x' : 'menu-2') + '" aria-hidden="true"></i>';
  });

  /* copy email */
  var cp = document.getElementById('copy');
  if (cp) cp.addEventListener('click', function () {
    var t = cp.dataset.value, label = cp.querySelector('span'), st = document.getElementById('copy-status');
    function done() {
      var en = root.lang === 'en';
      cp.classList.add('copied'); cp.querySelector('i').className = 'ti ti-check';
      label.textContent = en ? 'Copied' : 'Kopyalandı'; if (st) st.textContent = label.textContent;
      setTimeout(function () {
        cp.classList.remove('copied'); cp.querySelector('i').className = 'ti ti-copy';
        label.textContent = root.lang === 'en' ? label.dataset.en : label.dataset.tr; if (st) st.textContent = '';
      }, 1800);
    }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    function fallback() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); done(); }
  });

  /* reveal sections and cards once, as they scroll into view */
  var rv = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (n) { n.classList.add('shown'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(function (n) { io.observe(n); });
  }

  /* hero: typed titles */
  var ty = document.getElementById('typed');
  if (ty) {
    var words = { tr: JSON.parse(ty.dataset.tr), en: JSON.parse(ty.dataset.enWords) }, wi = 0, ci = 0, del = false, tm;
    function tick() {
      var list = words[root.lang === 'en' ? 'en' : 'tr'], w = list[wi];
      if (!del) { ci++; ty.textContent = w.slice(0, ci); if (ci === w.length) { del = true; tm = setTimeout(tick, 1700); return; } tm = setTimeout(tick, 70); }
      else { ci--; ty.textContent = w.slice(0, ci); if (ci === 0) { del = false; wi = (wi + 1) % list.length; tm = setTimeout(tick, 350); return; } tm = setTimeout(tick, 35); }
    }
    window.__typeRestart = function () {
      clearTimeout(tm); wi = 0; ci = 0; del = false;
      if (reduce) { ty.textContent = words[root.lang === 'en' ? 'en' : 'tr'].join(', '); return; }
      tick();
    };
    window.__typeRestart();
  }

  /* hero: light pulses moving along a grid */
  var cv = document.getElementById('grid');
  if (cv) {
    var ctx = cv.getContext('2d'), G = 34, W = 0, H = 0, pulses = [], col = {};
    function colors() { var s = getComputedStyle(root); col = { grid: s.getPropertyValue('--grid').trim(), p: s.getPropertyValue('--pulse').trim() }; if (reduce) draw(true); }
    window.__heroColors = function () { setTimeout(colors, 30); };
    function size() { var d = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function spawn() {
      var hz = Math.random() < .5, n = hz ? Math.floor(H / G) : Math.floor(W / G), line = (1 + Math.floor(Math.random() * Math.max(1, n - 1))) * G, dir = Math.random() < .5 ? 1 : -1, len = hz ? W : H;
      pulses.push({ hz: hz, line: line, pos: dir > 0 ? -40 : len + 40, dir: dir, v: .9 + Math.random() * 1.4, len: len });
    }
    function grid() {
      ctx.strokeStyle = col.grid; ctx.lineWidth = 1; ctx.beginPath();
      for (var x = G; x < W; x += G) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
      for (var y = G; y < H; y += G) { ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); }
      ctx.stroke();
    }
    function pulse(p) {
      var t = 50, x1 = p.hz ? p.pos : p.line, y1 = p.hz ? p.line : p.pos, x0 = p.hz ? p.pos - t * p.dir : p.line, y0 = p.hz ? p.line : p.pos - t * p.dir;
      var g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(' + col.p + ',0)'); g.addColorStop(1, 'rgba(' + col.p + ',.85)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0 + .5, y0 + .5); ctx.lineTo(x1 + .5, y1 + .5); ctx.stroke();
      ctx.fillStyle = 'rgba(' + col.p + ',1)'; ctx.beginPath(); ctx.arc(x1 + .5, y1 + .5, 2, 0, Math.PI * 2); ctx.fill();
    }
    var visible = true;
    function draw(once) {
      ctx.clearRect(0, 0, W, H); grid();
      if (!reduce) {
        if (pulses.length < 8 && Math.random() < .04) spawn();
        pulses.forEach(function (p) { p.pos += p.v * p.dir; pulse(p); });
        pulses = pulses.filter(function (p) { return p.pos > -60 && p.pos < p.len + 60; });
      }
      if (once !== true && !reduce && visible) requestAnimationFrame(draw);
    }
    size(); colors();
    window.addEventListener('resize', function () { size(); if (reduce) draw(true); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
      var was = visible; visible = e[0].isIntersecting; if (visible && !was && !reduce) requestAnimationFrame(draw);
    }).observe(cv);
    for (var i = 0; i < 3; i++) spawn();
    draw(reduce);
  }
})();
