/* Marko's restaurant page: a moving room behind the whole page, and Chef Marko, who opens the 3D walk-through. */
(function () {
  var WALK = 'floor-plan/index.html#walk';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.im-hero-restaurant');
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

  /* 1. The room behind the page. At the top it changes by itself; scrolling walks you through it. */
  if (hero) {
    var scenes = [
      ['images/Marko-Grilled-Chicken.jpg', 'Marko’s grilled chicken'],
      ['images/immersive/room-0997.jpg', 'Front dining room'],
      ['images/immersive/room-1004.jpg', 'Main dining room'],
      ['images/immersive/room-1003.jpg', 'Main dining room'],
      ['images/immersive/room-1011.jpg', 'Function room']
    ];
    var world = el('div', 'mk-world'), lean = el('div', 'mk-lean', world);
    world.setAttribute('aria-hidden', 'true');
    var imgs = scenes.map(function (s, i) { var im = el('img', 'mk-scene' + (i ? '' : ' is-on'), lean); im.alt = ''; if (!i) im.src = s[0]; return im; });
    var glow = el('div', 'mk-glow', world), dust = el('canvas', 'mk-dust', world);
    document.body.insertBefore(world, document.body.firstChild);
    document.body.classList.add('mk-world-on');
    var label = el('p', 'mk-scene-label', hero); label.setAttribute('aria-hidden', 'true'); label.textContent = scenes[0][1];

    function loadRooms() { imgs.forEach(function (im, i) { if (!im.src) im.src = scenes[i][0]; }); }
    if (document.readyState === 'complete') loadRooms(); else addEventListener('load', loadRooms);

    var cur = 0, since = performance.now(), mx = 0, my = 0, lx = 0, ly = 0, zoom = 1.04;
    function show(i, now) {
      if (i === cur || !imgs[i].complete || !imgs[i].naturalWidth) return;
      imgs[cur].classList.remove('is-on'); imgs[i].classList.add('is-on'); cur = i; since = now; label.textContent = scenes[i][1];
    }
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

    var ctx = dust.getContext('2d'), W, H, specks = [];
    function size() { W = dust.width = innerWidth; H = dust.height = innerHeight; }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 40; i++) specks.push([Math.random(), Math.random(), .7 + Math.random() * 2, .012 + Math.random() * .03, Math.random() * 6.28]);

    var last = 0;
    function tick(now) {
      if (!reduce) requestAnimationFrame(tick);
      if (document.body.classList.contains('mk-inside') && now - last < 1000) return;   // rest while the walk-through is open
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var y = scrollY, top = y < innerHeight * .6, target;
      world.style.setProperty('--mk-tint', top ? 0 : .22);
      if (top) {
        if (now - since > 7000) show((cur + 1) % imgs.length, now);
        target = 1.04 + Math.min(1, (now - since) / 8500) * .12;
      } else {
        var end = document.documentElement.scrollHeight - innerHeight, p = Math.min(.999, (y - innerHeight * .6) / Math.max(1, end - innerHeight * .6)) * (imgs.length - 1);
        show(1 + Math.floor(p), now); target = 1.04 + (p % 1) * .28;                    // each room comes towards you as you scroll
      }
      var k = reduce ? 1 : 1 - Math.exp(-dt * 4);
      zoom += (target - zoom) * k; lx += (mx - lx) * k; ly += (my - ly) * k;
      imgs[cur].style.transform = 'scale(' + (reduce ? 1.04 : zoom).toFixed(4) + ')';
      if (reduce) return;
      lean.style.transform = 'translate3d(' + (-lx * 34).toFixed(1) + 'px,' + (-ly * 22).toFixed(1) + 'px,0)';
      glow.style.setProperty('--mx', (50 + lx * 100) + '%'); glow.style.setProperty('--my', (50 + ly * 100) + '%');
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#ffe2a8';
      specks.forEach(function (s) {
        s[1] -= s[3] * dt; if (s[1] < -.03) { s[1] = 1.03; s[0] = Math.random(); }
        ctx.globalAlpha = .15 + .4 * Math.pow(Math.sin(now / 1100 + s[4]), 2);
        ctx.beginPath(); ctx.arc((s[0] + Math.sin(now / 2600 + s[4]) * .015 + lx * .03 * s[2]) * W, s[1] * H, s[2], 0, 6.283); ctx.fill();
      });
    }
    if (reduce) { addEventListener('scroll', function () { tick(performance.now()); }, { passive: true }); tick(performance.now()); }
    else requestAnimationFrame(tick);
  }

  /* 2. Chef Marko */
  var parts = ['body', 'head', 'blink', 'handL', 'handR'].map(function (n) { return '<img class="mk-' + n + '" src="images/chef-marko/' + n + '.webp" width="680" height="960" alt="" draggable="false">'; }).join('');
  var chef = el('a', 'mk-chef', document.body);
  chef.href = WALK;
  chef.draggable = false; chef.addEventListener('dragstart', function (e) { e.preventDefault(); });   // a small slip of the mouse still counts as a click
  chef.setAttribute('aria-label', 'Click me to walk around the restaurant in 3D');
  chef.innerHTML = '<span class="mk-bubble">Click me to walk around the restaurant!</span><span class="mk-figure" aria-hidden="true">' + parts + '</span>';
  function quiet() { chef.classList.toggle('is-quiet', scrollY > innerHeight * .7); }   // the speech bubble steps aside once people start reading
  addEventListener('scroll', quiet, { passive: true }); quiet();

  /* 3. Step inside: the walk-through opens over the page, so nothing reloads and Back returns here */
  var door = new Image(); addEventListener('load', function () { door.src = 'images/immersive/walk-first-view.jpg'; });
  var portal = null, byKey = false;                                // keyboard users get their focus ring back on the chef
  function leave() {
    if (!portal) return; var p = portal; portal = null;
    p.classList.remove('is-open'); document.body.classList.remove('mk-inside'); if (byKey) chef.focus({ preventScroll: true });
    setTimeout(function () { p.remove(); }, reduce ? 0 : 1100);
  }
  function enter() {
    if (portal) return;
    var r = chef.getBoundingClientRect(), p = portal = el('div', 'mk-portal'), t0 = performance.now();
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', '3D walk-through of Marko’s Restaurant');
    p.style.setProperty('--px', (r.left + r.width / 2) + 'px'); p.style.setProperty('--py', (r.top + r.height * .45) + 'px');
    var f = el('iframe'); f.title = '3D walk-through of Marko’s Restaurant';
    var d = el('div', 'mk-door', p); d.innerHTML = '<img src="images/immersive/walk-first-view.jpg" alt=""><p>Stepping inside Marko’s…</p>';
    var b = el('button', 'mk-back', p); b.type = 'button'; b.textContent = 'Back to the website'; b.onclick = function () { history.state && history.state.mkWalk ? history.back() : leave(); };
    function ready() {                                            // the picture stays up until the 3D room is really on screen
      var ok = true; try { var l = f.contentDocument.getElementById('load'); ok = !!l && l.hidden; } catch (e) {}
      if (!ok && performance.now() - t0 < 30000) { setTimeout(ready, 150); return; }
      setTimeout(function () { p.classList.add('is-live'); f.focus(); }, 400);
    }
    f.onload = function () {
      try {                                                        // links inside the walk-through leave it instead of nesting
        var doc = f.contentDocument, base = doc.createElement('base'); base.target = '_top'; doc.head.appendChild(base);
        doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') b.click(); });
      } catch (e) {}
      ready();
    };
    document.body.appendChild(p); document.body.classList.add('mk-inside');
    void p.offsetWidth; p.classList.add('is-open');
    // the 3D room is heavy to build, so it starts once the circle has finished opening
    setTimeout(function () { if (portal === p) { f.src = WALK; p.insertBefore(f, d); } }, reduce ? 0 : 1150);
    try { history.pushState({ mkWalk: 1 }, ''); } catch (e) {}
  }
  chef.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); byKey = e.detail === 0; enter(); });
  addEventListener('popstate', leave);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && portal) portal.querySelector('.mk-back').click(); });
})();
