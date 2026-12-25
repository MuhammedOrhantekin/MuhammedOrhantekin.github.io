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

  /* dokunmatik ekran: ortadaki kart seçili görünür */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.fcard,.prow,.wcard,.jcard'));
  if (cards.length && window.matchMedia('(hover: none)').matches) {
    var tick = false, pick = function () {
      tick = false;
      var mid = innerHeight * .5, best = null;
      cards.forEach(function (c) { var r = c.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) best = c; });
      if (best) cards.forEach(function (c) { c.classList.toggle('sel', c === best); });
      else if (cards[0].getBoundingClientRect().top > mid) cards[0].classList.remove('sel');
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(pick); } }, { passive: true });
    addEventListener('resize', pick); pick();
  }

  /* telefon: süsler hafif çalışır, kaydırma takılmaz */
  var lite = window.matchMedia('(max-width: 860px)').matches;
  document.querySelectorAll('.rise').forEach(function (n) { n.addEventListener('animationend', function () { n.classList.remove('rise'); n.style.animationDelay = ''; }); });

  /* üst çizgi yalnızca sayfa kaydırılınca görünür */
  var sh = document.querySelector('.site-header'), was = null;
  function headLine() { var on = window.pageYOffset > 6; if (on !== was) { was = on; sh.classList.toggle('scrolled', on); } }
  window.addEventListener('scroll', headLine, { passive: true }); headLine();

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

  /* architecture diagram: builds itself in the order data flows */
  var box = document.querySelector('.archbox');
  if (box && !reduce && 'IntersectionObserver' in window) {
    box.classList.add('anim');
    var play = function () { box.classList.remove('play'); void box.offsetWidth; box.classList.add('play'); };
    var ao = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { play(); ao.disconnect(); } }, { threshold: .35 });
    ao.observe(box);
  }

  /* experience: the timeline fills as you scroll */
  var rl = Array.prototype.slice.call(document.querySelectorAll('.tl .role .body'));
  if (rl.length && !reduce) {
    document.querySelector('.tl').classList.add('live');
    var fill = function () {
      var y = window.innerHeight * .62, end = window.pageYOffset + window.innerHeight >= root.scrollHeight - 4;
      rl.forEach(function (b) {
        var r = b.getBoundingClientRect(), f = end ? 1 : Math.max(0, Math.min(1, (y - r.top - 14) / r.height));
        b.style.setProperty('--f', f.toFixed(3)); b.classList.toggle('on', f > 0);
      });
    };
    window.addEventListener('scroll', function () { requestAnimationFrame(fill); }, { passive: true });
    window.addEventListener('resize', fill); fill();
  }

  /* scroll progress lights a route through the background network */
  var ticking = false;
  function progress() {
    ticking = false;
    var y = window.pageYOffset, m = root.scrollHeight - window.innerHeight;
    root.style.setProperty('--p', m > 80 ? Math.min(1, y / m).toFixed(4) : 0);
    root.style.setProperty('--h', Math.min(1, y / (window.innerHeight * .7)).toFixed(3));
  }
  if (lite) root.style.setProperty('--h', 1);
  else {
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(progress); } }, { passive: true });
    window.addEventListener('resize', progress); progress();
  }

  /* hero: the same network, drifting, with signals hopping between nodes */
  var cv = document.getElementById('grid');
  if (cv) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, N = [], L = [], sig = [], ink = '', visible = true, ms = null, waves = [], hero = cv.parentNode;
    function colors() { ink = getComputedStyle(root).getPropertyValue('--pulse').trim(); if (reduce) draw(0); }
    window.__heroColors = function () { setTimeout(colors, 30); };
    function build() {
      var d = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2), G = Math.max(115, Math.min(165, cv.clientWidth / 9));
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
    function near(x, y) { var b = 0, m = 1e9; N.forEach(function (n, i) { var d = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y); if (d < m) { m = d; b = i; } }); return b; }
    function wave(x, y) {
      var s = near(x, y), D = N.map(function () { return -1; }), q = [s]; D[s] = 0;
      while (q.length) { var i = q.shift(); N[i].l.forEach(function (j) { if (D[j] < 0) { D[j] = D[i] + 1; q.push(j); } }); }
      waves.push({ D: D, t: performance.now() }); if (waves.length > 3) waves.shift();
    }
    if (!reduce) {
      hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var r = cv.getBoundingClientRect(); ms = [e.clientX - r.left, e.clientY - r.top]; });
      hero.addEventListener('pointerleave', function () { ms = null; });
      hero.addEventListener('click', function (e) { if (e.target.closest('a,button')) return; var r = cv.getBoundingClientRect(); wave(e.clientX - r.left, e.clientY - r.top); });
    }
    function react(P) {
      if (ms) {
        var R = 190;
        P.forEach(function (p, i) {
          var d = Math.hypot(p[0] - ms[0], p[1] - ms[1]); if (d > R) return;
          var a = 1 - d / R;
          ctx.fillStyle = 'rgba(' + ink + ',' + Math.min(1, .42 + a * 1.1).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p[0], p[1], N[i].r + a * 2.2, 0, 6.29); ctx.fill();
        });
      }
      var now = performance.now();
      waves = waves.filter(function (w) { return now - w.t < 2600; });
      waves.forEach(function (w) {
        var f = (now - w.t) / 170;
        L.forEach(function (l) {
          var da = w.D[l[0]], db = w.D[l[1]]; if (da < 0 || da === db) return;
          var a = P[da < db ? l[0] : l[1]], b = P[da < db ? l[1] : l[0]], k = f - Math.min(da, db); if (k < 0 || k > 3.4) return;
          var e = Math.min(1, k), o = (k < 1 ? 1 : 1 - (k - 1) / 2.4) * Math.max(.25, 1 - Math.min(da, db) / 11);
          ctx.strokeStyle = 'rgba(' + ink + ',' + (o * .9).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); ctx.stroke();
        });
      });
    }
    function at(n, T) { return [n.x + Math.sin(T / 3800 + n.a) * 9, n.y + Math.cos(T / 4600 + n.a) * 9]; }
    var lastT = 0;
    function draw(T) {
      if (lite && !reduce && T - lastT < 30) { if (visible) requestAnimationFrame(draw); return; }
      var step = lite ? .018 : .009; lastT = T;
      ctx.clearRect(0, 0, W, H);
      var P = N.map(function (n) { return at(n, T || 0); });
      ctx.strokeStyle = 'rgba(' + ink + ',.2)'; ctx.lineWidth = 1; ctx.beginPath();
      L.forEach(function (l) { ctx.moveTo(P[l[0]][0], P[l[0]][1]); ctx.lineTo(P[l[1]][0], P[l[1]][1]); }); ctx.stroke();
      ctx.fillStyle = 'rgba(' + ink + ',.42)';
      P.forEach(function (p, i) { ctx.beginPath(); ctx.arc(p[0], p[1], N[i].r, 0, 6.29); ctx.fill(); });
      sig.forEach(function (s) {
        if (!reduce) { s.p += step; if (s.p >= 1) { var o = N[s.t].l.filter(function (q) { return q !== s.f; }); var nx = o.length ? o[Math.floor(Math.random() * o.length)] : s.f; s.f = s.t; s.t = nx; s.p = 0; } }
        var a = P[s.f], b = P[s.t], q = Math.max(0, s.p - .3), x0 = a[0] + (b[0] - a[0]) * q, y0 = a[1] + (b[1] - a[1]) * q, x1 = a[0] + (b[0] - a[0]) * s.p, y1 = a[1] + (b[1] - a[1]) * s.p;
        ctx.strokeStyle = 'rgba(' + ink + ',.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.fillStyle = 'rgba(' + ink + ',1)'; ctx.beginPath(); ctx.arc(x1, y1, 2.2, 0, 6.29); ctx.fill();
      });
      if (!reduce) react(P);
      if (lite) {
        ctx.globalCompositeOperation = 'destination-out';
        var g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, H * .42); g.addColorStop(0, 'rgba(0,0,0,.88)'); g.addColorStop(.45, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        g = ctx.createLinearGradient(0, H * .72, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000');
        ctx.fillStyle = g; ctx.fillRect(0, H * .72, W, H * .28);
        ctx.globalCompositeOperation = 'source-over';
      }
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
