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

  /* scroll progress lights a route through the background network */
  var ticking = false;
  function progress() {
    ticking = false;
    var y = window.pageYOffset, m = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--p', m > 80 ? Math.min(1, y / m).toFixed(4) : 0);
    root.style.setProperty('--h', Math.min(1, y / (window.innerHeight * .7)).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
  window.addEventListener('resize', progress); progress();

  /* hero: the same network, drifting, with signals hopping between nodes */
  var cv = document.getElementById('grid');
  if (cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, N = [], L = [], sig = [], ink = '', visible = true;
    function colors() { ink = getComputedStyle(root).getPropertyValue('--pulse').trim(); if (reduce) draw(0); }
    window.__heroColors = function () { setTimeout(colors, 30); };
    function build() {
      var d = window.devicePixelRatio || 1, G = Math.max(115, Math.min(165, cv.clientWidth / 9));
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      N = []; L = []; sig = [];
      for (var y = -G / 2; y < H + G; y += G) for (var x = -G / 2; x < W + G; x += G)
        N.push({ x: x + (Math.random() - .5) * G * .8, y: y + (Math.random() - .5) * G * .8, r: 1.8 + Math.random() * 2.2, a: Math.random() * 6.28, l: [] });
      N.forEach(function (n, i) {
        N.map(function (m, j) { return [j, (m.x - n.x) * (m.x - n.x) + (m.y - n.y) * (m.y - n.y)]; }).sort(function (a, b) { return a[1] - b[1]; }).slice(1, 4).forEach(function (q) {
          var j = q[0]; if (n.l.indexOf(j) < 0) { n.l.push(j); N[j].l.push(i); L.push([i, j]); }
        });
      });
      for (var k = 0; k < Math.max(4, Math.round(W / 190)); k++) { var s = Math.floor(Math.random() * N.length); sig.push({ f: s, t: N[s].l[0], p: Math.random() }); }
    }
    function at(n, T) { return [n.x + Math.sin(T / 3800 + n.a) * 9, n.y + Math.cos(T / 4600 + n.a) * 9]; }
    function draw(T) {
      ctx.clearRect(0, 0, W, H);
      var P = N.map(function (n) { return at(n, T || 0); });
      ctx.strokeStyle = 'rgba(' + ink + ',.2)'; ctx.lineWidth = 1; ctx.beginPath();
      L.forEach(function (l) { ctx.moveTo(P[l[0]][0], P[l[0]][1]); ctx.lineTo(P[l[1]][0], P[l[1]][1]); }); ctx.stroke();
      ctx.fillStyle = 'rgba(' + ink + ',.42)';
      P.forEach(function (p, i) { ctx.beginPath(); ctx.arc(p[0], p[1], N[i].r, 0, 6.29); ctx.fill(); });
      sig.forEach(function (s) {
        if (!reduce) { s.p += .009; if (s.p >= 1) { var o = N[s.t].l.filter(function (q) { return q !== s.f; }); var nx = o.length ? o[Math.floor(Math.random() * o.length)] : s.f; s.f = s.t; s.t = nx; s.p = 0; } }
        var a = P[s.f], b = P[s.t], q = Math.max(0, s.p - .3), x0 = a[0] + (b[0] - a[0]) * q, y0 = a[1] + (b[1] - a[1]) * q, x1 = a[0] + (b[0] - a[0]) * s.p, y1 = a[1] + (b[1] - a[1]) * s.p;
        ctx.strokeStyle = 'rgba(' + ink + ',.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = 'rgba(' + ink + ',1)'; ctx.beginPath(); ctx.arc(x1, y1, 2.2, 0, 6.29); ctx.fill();
      });
      if (!reduce && visible) requestAnimationFrame(draw);
    }
    build(); colors();
    var lastW = W;
    window.addEventListener('resize', function () { if (cv.clientWidth !== lastW || cv.clientHeight > H) { lastW = cv.clientWidth; build(); if (reduce) draw(0); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) {
      var was = visible; visible = e[0].isIntersecting; if (visible && !was && !reduce) requestAnimationFrame(draw);
    }).observe(cv);
    if (!reduce) requestAnimationFrame(draw);
  }
})();
