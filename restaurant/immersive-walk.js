/* Marko's restaurant page: the dishes on the plate, and Chef Marko, who opens the 3D walk-through. */
(function () {
  var WALK = 'floor-plan/index.html#walk';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }

  /* 1. The dish: four dishes take turns until someone picks one */
  var hero = document.querySelector('.mk-hero'), stage = hero.querySelector('.mk-stage'), food = hero.querySelector('.mk-food'), steam = food.querySelector('.mk-steam');
  var picks = [].slice.call(hero.querySelectorAll('.mk-picks button')), names = [].slice.call(hero.querySelectorAll('.mk-picks p, .mk-line small'));
  var shots = [food.querySelector('img')], cur = 0, timer = 0;
  picks.forEach(function (b, i) {
    if (i) { shots[i] = el('img'); shots[i].alt = ''; food.insertBefore(shots[i], steam); }
    b.addEventListener('click', function () { clearInterval(timer); serve(i); });
  });
  function serve(i) {
    if (!shots[i].src) shots[i].src = picks[i].querySelector('img').src;
    var show = function () {
      shots.forEach(function (im, k) { im.classList.toggle('is-on', k === i); im.alt = k === i ? picks[k].getAttribute('aria-label') : ''; });
      picks.forEach(function (p, k) { p.setAttribute('aria-pressed', k === i); });
      names.forEach(function (n) { n.textContent = picks[i].getAttribute('aria-label'); }); cur = i;
    };
    if (shots[i].decode) shots[i].decode().then(show, show); else show();
  }
  if (!reduce) addEventListener('load', function () {
    timer = setInterval(function () { if (!document.hidden && scrollY < innerHeight * .15) serve((cur + 1) % picks.length); }, 6000);
  });

  /* The journey: each gold ring grows until people have passed through it into the next scene.
     Everything is drawn from one number, p: 0 at the top of the page, 1 at the end of the journey. */
  var root = document.documentElement, talk = null, arrived = false;
  if (!reduce) (function () {
    var scenes = [].slice.call(stage.querySelectorAll('.mk-scene')), rings = [].slice.call(stage.querySelectorAll('.mk-ring')), pics = scenes.map(function (s) { return s.querySelector(':scope > img'); });
    var front = stage.querySelector('.mk-front'), lines = [].slice.call(stage.querySelectorAll('.mk-line')), shade = stage.querySelector('.mk-shade');
    var W, H, D, X, Y, S, length, p = -1, busy = 0, mx = 0, my = 0, tx = 0, ty = 0;
    function part(a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
    function soft(t) { return t * t * (3 - 2 * t); }
    function mix(a, b, t) { return a + (b - a) * t; }
    function grow(a, b, t) { return a * Math.pow(b / a, t); }            // steady zoom: the same step looks the same at any size
    function show(e, o, y) { e.style.opacity = o; e.style.visibility = o > .01 ? 'visible' : 'hidden'; e.style.transform = y ? 'translateY(' + y.toFixed(1) + 'px)' : ''; }
    function measure() {
      W = stage.clientWidth; H = stage.clientHeight; D = rings[0].offsetWidth / 1.6; X = rings[0].offsetLeft; Y = rings[0].offsetTop; S = food.offsetHeight; length = hero.offsetHeight - H; p = -1; run();
    }
    function ring(k, x, y, r, t) {
      var on = t > 0 && t < 1 || k === 0 && t === 0, e = rings[k]; e.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      e.style.opacity = k ? Math.min(1, t * 9) : 1;
      e.style.transform = 'translate(-50%,-50%) translate(' + (x - X).toFixed(1) + 'px,' + (y - Y).toFixed(1) + 'px) rotate(' + (t * 60).toFixed(2) + 'deg) scale(' + (r / (.374 * 1.6 * D)).toFixed(4) + ')';
    }
    function hole(k, x, y, r, t) { scenes[k].style.visibility = t > 0 || k === 0 ? 'visible' : 'hidden'; scenes[k].style.clipPath = t >= 1 ? 'none' : 'circle(' + r.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)'; }
    function draw() {
      var a = soft(part(.03, .3)), b = soft(part(.4, .64)), c = soft(part(.73, .93)), far = Math.hypot(W, H) / 2 * 1.04, start = Math.min(W, H) * .02;
      // the dish on its plate
      var x = mix(X, W / 2, a), y = mix(Y, H / 2, a), r = grow(.376 * D, far, a), k = grow(1, Math.max(1, W / (S * 1.333), H / S) * 1.04, a) * mix(1, 1.45, b);
      hole(0, x, y, r, a); ring(0, x - tx * 7, y - ty * 5, r, a);
      food.style.transform = 'translate(' + (x - X + tx * 12).toFixed(1) + 'px,' + (y - Y + ty * 8).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
      if (b >= 1) scenes[0].style.visibility = 'hidden';
      // the full table, then the friends around it
      r = grow(start, far, b); hole(1, W / 2, H / 2, r, b); ring(1, W / 2, H / 2, r, b);
      pics[1].style.transform = 'translate(' + (tx * 10).toFixed(1) + 'px,' + (ty * 8).toFixed(1) + 'px) scale(' + (mix(1.04, 1.12, part(.4, .75)) * mix(1, 1.4, c)).toFixed(4) + ')';
      if (c >= 1) scenes[1].style.visibility = 'hidden';
      r = grow(start, far, c); hole(2, W / 2, H / 2, r, c); ring(2, W / 2, H / 2, r, c);
      pics[2].style.transform = 'translate(' + (tx * 10).toFixed(1) + 'px,' + (ty * 8).toFixed(1) + 'px) scale(' + mix(1.04, 1.1, part(.73, 1)).toFixed(4) + ')';
      // words
      var out = part(.02, .1); show(front, 1 - out, -60 * out); shade.style.opacity = part(.18, .3);
      show(lines[0], Math.min(part(.22, .29), 1 - part(.4, .46)), 40 * (1 - part(.22, .3)));
      show(lines[1], Math.min(part(.56, .63), 1 - part(.73, .79)), 40 * (1 - part(.56, .64)));
      show(lines[2], part(.86, .93), 40 * (1 - part(.86, .94)));
      if (arrived !== p > .9) { arrived = p > .9; if (talk) talk(); }
    }
    function step() {
      var goal = Math.max(0, Math.min(1, scrollY / length)), d = goal - p, ex = mx - tx, ey = my - ty;
      if (p < 0) p = goal; else p = Math.abs(d) < .0004 ? goal : p + d * .16;
      tx += ex * .08; ty += ey * .08; draw();
      busy = p !== goal || Math.abs(ex) + Math.abs(ey) > .004 ? requestAnimationFrame(step) : 0;
    }
    function run() { root.classList.toggle('mk-in-scene', scrollY < length + H * .4); if (!busy && (scrollY < length + H || p !== 1)) busy = requestAnimationFrame(step); }
    addEventListener('scroll', run, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); measure();
    if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', function (e) { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; run(); }, { passive: true });

    /* "Come inside" plays the whole journey; any scroll, touch or key hands control back */
    var ride = 0; function stop() { cancelAnimationFrame(ride); ride = 0; }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, stop, { passive: true }); });
    stage.querySelector('.mk-cue').addEventListener('click', function () {
      var t0 = performance.now(), from = scrollY, last = 9000;
      stop(); ride = requestAnimationFrame(function go(now) {
        var t = Math.max(0, Math.min(1, (now - t0) / last)); scrollTo({ top: from + (length - from) * (.5 - Math.cos(Math.PI * t) / 2), behavior: 'instant' });
        ride = t < 1 ? requestAnimationFrame(go) : 0;
      });
    });
  })();
  /* 2. Chef Marko: one small drawing (images/chef-marko/chef.svg) that waves, blinks and looks at the pointer */
  var chef = el('a', 'mk-chef');
  chef.href = WALK;
  chef.draggable = false; chef.addEventListener('dragstart', function (e) { e.preventDefault(); });   // a small slip of the mouse still counts as a click
  chef.setAttribute('aria-label', 'Click me to walk around the restaurant in 3D');
  chef.innerHTML = '<span class="mk-bubble">Click me to walk around the restaurant!</span><span class="mk-figure" aria-hidden="true"></span><span class="mk-tag" aria-hidden="true">Walk inside</span>';
  fetch('images/chef-marko/chef.svg').then(function (r) { if (!r.ok) throw r; return r.text(); }).then(function (svg) {
    chef.querySelector('.mk-figure').innerHTML = svg; document.body.appendChild(chef);
    var look = chef.querySelector('.ck-look');
    if (!reduce && matchMedia('(hover: hover)').matches) addEventListener('pointermove', function (e) {
      var r = chef.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .48, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 220);
      look.style.transform = 'translate(' + (dx / d * 7 * k).toFixed(1) + 'px,' + (dy / d * 6 * k).toFixed(1) + 'px)';
    }, { passive: true });
  }).catch(function () {});
  function quiet() { chef.classList.toggle('is-quiet', scrollY > hero.offsetHeight - innerHeight * .6); }   // steps back into the corner once people start reading
  if (!reduce) (talk = function () { chef.classList.toggle('is-silent', !arrived); })();                        // speaks when people reach the dining room
  addEventListener('scroll', quiet, { passive: true }); quiet();

  /* 3. Step inside: the walk-through opens over the page, so nothing reloads and Back returns here */
  var portal = null, byKey = false;                                // keyboard users get their focus ring back on the chef
  chef.addEventListener('pointerenter', function () { new Image().src = 'images/immersive/walk-first-view.jpg'; }, { once: true });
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
  hero.querySelector('[data-walk]').addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); byKey = false; enter(); });
  addEventListener('popstate', leave);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && portal) portal.querySelector('.mk-back').click(); });
})();
