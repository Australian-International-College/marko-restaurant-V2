// Builds the 3D restaurant from PLACE. Everything static is merged per material, so it runs on a laptop GPU.
window.buildScene = function (renderer) {
  const P = PLACE, T = THREE, H = P.H, rad = Math.PI / 180;
  const scene = new T.Scene();
  const layers = {};
  for (const n of ['shell', 'ceiling', 'lamps', 'fixed', 'loose']) { layers[n] = new T.Group(); scene.add(layers[n]); }

  // ---------- textures ----------
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function canvasTex(w, h, mw, mh, draw) {      // mw x mh metres per repeat
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / mw, 1 / mh);
    t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; return t;
  }
  function grain(g, x, y, w, h, n, dark, light, along) {
    for (let i = 0; i < n; i++) {
      g.strokeStyle = rnd() < .6 ? dark : light; g.lineWidth = .5 + rnd() * 1.6; g.beginPath();
      if (along === 'x') { const yy = y + rnd() * h, a = x + rnd() * w * .7; g.moveTo(a, yy); g.bezierCurveTo(a + w * .1, yy + rnd() * 4 - 2, a + w * .2, yy + rnd() * 4 - 2, Math.min(x + w, a + w * (.15 + rnd() * .5)), yy + rnd() * 4 - 2); }
      else { const xx = x + rnd() * w, a = y + rnd() * h * .7; g.moveTo(xx, a); g.bezierCurveTo(xx + rnd() * 4 - 2, a + h * .1, xx + rnd() * 4 - 2, a + h * .2, xx + rnd() * 4 - 2, Math.min(y + h, a + h * (.15 + rnd() * .5))); }
      g.stroke();
    }
  }
  const planks = canvasTex(2048, 2048, 4.8, 4.8, (g, w, h) => {
    const rows = 26, rh = h / rows, cols = ['#5d4636', '#523d30', '#68503e', '#493629', '#705744', '#584233', '#634b3a', '#4e3b2e', '#745c49'];
    for (let r = 0; r < rows; r++) {
      const off = rnd() * w, n = 4;
      for (let i = 0; i < n; i++) for (const s of [0, -w]) {
        const x = off + i * w / n + s; g.save(); g.beginPath(); g.rect(x, r * rh, w / n, rh); g.clip();
        if (s === 0) g._c = cols[Math.floor(rnd() * cols.length)];
        g.fillStyle = cols[(r * 7 + i * 5 + (r * i) % 4) % cols.length]; g.fillRect(x, r * rh, w / n, rh);
        grain(g, x, r * rh, w / n, rh, 34, 'rgba(30,18,10,.26)', 'rgba(210,180,150,.14)', 'x');
        g.strokeStyle = 'rgba(20,12,8,.42)'; g.lineWidth = 1.6; g.strokeRect(x, r * rh, w / n, rh); g.restore();
      }
    }
  });
  planks.rotation = Math.PI / 2;      // boards run away from the logo wall, as in the photos
  const blueTile = canvasTex(1024, 1024, 1.24, 1.24, (g, w, h) => {
    g.fillStyle = '#d9e2e4'; g.fillRect(0, 0, w, h); const cx = 16, cy = 4, tw = w / cx, th = h / cy;
    for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
      const l = 50 + rnd() * 5, gr = g.createLinearGradient(i * tw, 0, (i + 1) * tw, 0);
      gr.addColorStop(0, `hsl(198 24% ${l + 5}%)`); gr.addColorStop(.2, `hsl(199 25% ${l}%)`); gr.addColorStop(1, `hsl(200 26% ${l - 3}%)`);
      g.fillStyle = gr; g.fillRect(i * tw + 2, j * th + 2, tw - 4, th - 4);
    }
  });
  const darkTile = canvasTex(1024, 1024, 1.2, 1.2, (g, w, h) => {
    g.fillStyle = '#55524e'; g.fillRect(0, 0, w, h); const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const l = 21 + rnd() * 5; g.fillStyle = `hsl(220 4% ${l}%)`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); for (let k = 0; k < 240; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * .06})`; g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 2, 2); } }
  });
  const woodFn = (base, d, l) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '40,25,12' : '190,150,105'},${.04 + rnd() * .1})`; g.fillRect(rnd() * w, 0, 6 + rnd() * 50, h); } grain(g, 0, 0, w, h, 700, d, l, 'y'); };
  const wood = canvasTex(1024, 1024, 1.2, 1.5, woodFn('#7d6047', 'rgba(45,28,14,.3)', 'rgba(205,170,125,.16)'));
  const oak = canvasTex(512, 512, 1, 1, woodFn('#b88a58', 'rgba(110,70,30,.25)', 'rgba(240,205,150,.2)'));
  const marbleFn = (base, vein) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let k = 0; k < 26; k++) { let x = rnd() * w, y = rnd() * h; const a = .7 + rnd() * .3; for (let s = 0; s < 40; s++) { g.strokeStyle = `rgba(${vein},${.05 + rnd() * .3})`; g.lineWidth = .6 + rnd() * 3.4; g.beginPath(); g.moveTo(x, y); x += 16 * a + rnd() * 10; y += 10 * (1 - a) + rnd() * 26 - 9; g.lineTo(x, y); g.stroke(); } } };
  const marble = canvasTex(1024, 1024, 1.6, 1.6, marbleFn('#eeebe6', '96,82,68'));
  // table tops: cream marble with long brown-grey veins that all run the same way
  const tableMarble = canvasTex(1024, 1024, 1.5, 1.5, (g, w, h) => {
    g.fillStyle = '#ece3d5'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 15; k++) { let y = (k + rnd()) * h / 15 * 1.5 - h * .3, x = -20, t = .5 + rnd() * .35; const bold = k % 3 === 0; while (x < w + 20) { const nx = x + 14 + rnd() * 16, ny = y + (nx - x) * t + rnd() * 22 - 11; for (const [lw, a] of bold ? [[20, .07], [8, .16], [2.6, .42]] : [[8, .06], [1.5, .26]]) { g.strokeStyle = `rgba(116,95,80,${a})`; g.lineWidth = lw * (.6 + rnd() * .7); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); } if (rnd() < .1) { g.strokeStyle = 'rgba(116,95,80,.24)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 60, y + 6, x + 130 + rnd() * 90, y - 40 + rnd() * 50); g.stroke(); } x = nx; y = ny; } }
  });
  const greyStone = canvasTex(512, 512, 1.6, 1.6, marbleFn('#b9b3aa', '110,100,90'));
  const curtain = canvasTex(1024, 64, 1.3, 1, (g, w, h) => { for (let x = 0; x < w; x++) { const v = .5 + .3 * Math.sin(x / w * Math.PI * 16) + .2 * Math.sin(x / w * Math.PI * 38 + 1); g.fillStyle = `hsl(281 46% ${11 + v * 19}%)`; g.fillRect(x, 0, 1, h); } });
  const amber = canvasTex(512, 512, .9, .9, (g, w, h) => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h); const c = ['#d9793f', '#3a2a28', '#e3a869', '#c96a38']; for (let i = 0; i < 4; i++) { g.fillStyle = c[i]; g.fillRect(w * .36, i * h / 4 + 6, w * .28, h / 4 - 12); } g.strokeStyle = '#3b3430'; g.lineWidth = 2; g.strokeRect(w * .35, -5, w * .3, h + 10); });
  const slat = canvasTex(512, 704, 1.04, 1.43, (g, w, h) => { g.fillStyle = '#f0e7d2'; g.fillRect(0, 0, w, h); const c = ['#dd9a5c', '#33363f', '#d98f4f']; for (let i = 0; i < 3; i++) { g.fillStyle = c[i]; g.fillRect(w * .37, h * (.29 + i * .142), w * .26, h * .132); } g.fillStyle = 'rgba(90,78,60,.55)'; for (let i = 0; i < 5; i++) for (const y of [.02, .74]) g.fillRect(w * (.3 + i * .1), h * y, 5, h * .24); });
  const blackCeil = canvasTex(512, 512, 3, 3, (g, w, h) => { g.fillStyle = '#1a1918'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '90,86,82'},${rnd() * .2})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1 + rnd() * 4); } g.strokeStyle = '#0c0c0c'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); });
  const rubber = canvasTex(256, 256, .3, .3, (g, w, h) => { g.fillStyle = '#17181a'; g.fillRect(0, 0, w, h); g.fillStyle = '#34363a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(i * 32 + 16, j * 32 + 16, 10, 0, 7); g.fill(); } });
  const seams = canvasTex(512, 256, 1.6, .8, (g, w, h) => { g.fillStyle = '#2a5f9e'; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#0f2f5a'); l.addColorStop(.03, '#3a72b3'); l.addColorStop(.5, '#2a5f9e'); l.addColorStop(.97, '#214f88'); l.addColorStop(1, '#0f2f5a'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#143a69'; g.fillRect(0, h * .5, w, 3); });
  const loader = new T.TextureLoader();
  function photoTex(n, mw, mh) { const t = loader.load(TEX[n]); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; if (mw) { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(1 / mw, 1 / mh); } return t; }

  // Turkish mosaic glass: rings of small bright pieces
  function mosaic(cols) { return new T.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 128, 1, 1, (g, w, h) => { g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h); for (let r = 0; r < 13; r++) for (let i = 0; i < 26; i++) { g.fillStyle = cols[(r * 2 + (i % 4 ? 0 : 1) + (r % 3 === 1 ? i : 0)) % cols.length]; g.beginPath(); g.arc((i + (r % 2) / 2) * w / 26 + 4, r * 10 + 5, 4.3, 0, 7); g.fill(); } }) }); }

  // ---------- materials ----------
  const S = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .8, metalness: 0, envMapIntensity: .8 }, o));
  const M = {
    planks: S({ map: planks, roughness: .52 }), darkTile: S({ map: darkTile, roughness: .6 }), pavers: S({ color: 0x8b8f92, roughness: .95 }),
    tile: S({ map: blueTile, roughness: .16, envMapIntensity: 1.0 }), wood: S({ map: wood, roughness: .6 }), oak: S({ map: oak }), ledge: S({ color: 0x74402a, roughness: .4 }),
    paint: S({ color: 0xd9d6cf }), white: S({ color: 0xf0ede6 }), blue: S({ color: 0xa9c6de }), marbleWall: S({ map: marble, roughness: .35, color: 0xe6dfd2 }),
    marble: S({ map: tableMarble, roughness: .24, color: 0xf2e9dc }), quartz: S({ map: marble, roughness: .3, color: 0xf3efe8 }), stoneTop: S({ map: greyStone, roughness: .2 }), cream: S({ color: 0xf0e8d6, roughness: .2 }), amber: S({ map: amber, roughness: .2 }),
    purple: S({ map: curtain, roughness: .95, envMapIntensity: .4 }), stone: S({ map: photoTex('stone', 2.1, 1.38), roughness: .95 }),
    blackCeil: S({ map: blackCeil, roughness: .95, envMapIntensity: .25, side: T.DoubleSide }), whiteCeil: S({ color: 0xf0ece4, side: T.DoubleSide }),
    black: S({ color: 0x141416, roughness: .45 }), frame: S({ color: 0x17181a, roughness: .4 }), blackPlastic: S({ color: 0x1b1b1d, roughness: .7 }), stage: S({ color: 0x17171a, roughness: .85, envMapIntensity: .4 }), tv: S({ color: 0x08090b, roughness: .08 }),
    blueLeather: S({ map: seams, roughness: .42, envMapIntensity: .5 }), redLeather: S({ color: 0x8d1730, roughness: .35 }), blackLeather: S({ color: 0x2b2b2e, roughness: .4 }), creamLeather: S({ color: 0xeadcc0, roughness: .5 }),
    maroon: S({ color: 0x3a1a1d, roughness: .4 }), chairWhite: S({ color: 0xe0d6c4, roughness: .5 }), steel: S({ color: 0xc9ccd0, roughness: .22, metalness: .9 }), brass: S({ color: 0x8a6a3a, roughness: .35, metalness: .8 }), gold: S({ color: 0xe0a92c, roughness: .25, metalness: .85, envMapIntensity: 1.3 }),
    mirror: S({ color: 0xcfd9dc, roughness: .04, metalness: 1, envMapIntensity: 1.1 }), cloth: S({ color: 0xe9e6df, roughness: 1 }), goldCloth: S({ color: 0xc9b765, roughness: .8, side: T.DoubleSide }), rubber: S({ map: rubber, roughness: .95 }), leaf: S({ color: 0x2f6b34, roughness: .8 }), screen: S({ color: 0xf5f5f3, roughness: .9 }),
    glass: S({ color: 0xbfd6de, roughness: .05, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide }),
    lampBlue: mosaic(['#dff2ff', '#2f7fe0', '#1746b8', '#8fd3ff', '#f4fbff']), lampAmber: mosaic(['#ffcf6b', '#ff9a2e', '#d8431f', '#ffe9ae', '#2e6fb5']), lampRed: mosaic(['#ff8a4a', '#e63b22', '#ffbf6e', '#a81f1a']), lampPink: mosaic(['#ff9ad8', '#e14aa8', '#ffd3ee', '#b2307f']), spot: new T.MeshBasicMaterial({ color: 0xfff0cf }), exit: new T.MeshBasicMaterial({ color: 0x19c46b }), blind: new T.MeshBasicMaterial({ color: 0xfaf7ef }),
    meat: S({ color: 0xb8433c, roughness: .5 }), orange: S({ color: 0xdd8a34, roughness: .6 }), greens: S({ color: 0x6f9c3f, roughness: .8 }), brothRed: S({ color: 0xa8230f, roughness: .12 }), brothCream: S({ color: 0xe8d6a4, roughness: .15 }),
    ivory: S({ color: 0xf4efe4, roughness: .95 }), blush: S({ color: 0xecc4c2, roughness: .9 }), rose: S({ color: 0xc77d88, roughness: .85 }), coral: S({ color: 0xe8694f, roughness: .35 }), plum: S({ color: 0x5c2a87, roughness: .4 }), sky: S({ color: 0x7db4cb, roughness: .35 }), teal: S({ color: 0x2f6373, roughness: .9 }), tealSeat: S({ color: 0x3d7687, roughness: .9 }),
    dance: S({ map: canvasTex(256, 256, 1.2, 1.2, (g, w) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f1ece2' : '#2b2a33'; g.fillRect(i * w / 2, j * w / 2, w / 2, w / 2); } }), roughness: .18 }),
    bulb: new T.MeshBasicMaterial({ color: 0xffd58c, toneMapped: false }), led: new T.MeshBasicMaterial({ color: 0xb79bff, toneMapped: false }), lantern: new T.MeshStandardMaterial({ color: 0xb3170f, emissive: 0x560603, roughness: .7 }),
    barwood: S({ map: photoTex('barwood', .9, .78), roughness: .55 }), barTop: S({ color: 0xf1ede4, roughness: .3 }), slat: S({ map: slat, roughness: .2 }), sage: S({ color: 0xc3cdbf, roughness: .75 }), boardRed: S({ color: 0x86401f, roughness: .55 }), caution: S({ color: 0xf2b416, roughness: .5 }), cable: S({ color: 0x2f77b5, roughness: .5 }), mimosa: S({ color: 0xf0c51e, roughness: .8 }), splash: S({ map: blueTile, color: 0x34495a, roughness: .25, envMapIntensity: .4 }), dim: new T.MeshBasicMaterial({ color: 0x0d0d0e }), botGreen: S({ color: 0x1d3a24, roughness: .25 }), botAmber: S({ color: 0x5c3412, roughness: .25 }), botRed: S({ color: 0x3c1319, roughness: .25 }), gauze: S({ color: 0xa89f92, roughness: .9, transparent: true, opacity: .45, depthWrite: false, side: T.DoubleSide }), paper: S({ color: 0xf4f3ee, roughness: .8 }),
    shadow: new T.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false, map: canvasShadow() }),
  };
  function canvasShadow() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.9)'); r.addColorStop(.6, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }

  // ---------- merging builder ----------
  const bins = {};
  function push(layer, mat, geo, m) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m);
    const b = (bins[layer + '|' + mat] = bins[layer + '|' + mat] || { p: [], n: [], u: [] });
    for (const [k, a] of [['p', g.attributes.position.array], ['n', g.attributes.normal.array], ['u', g.attributes.uv.array]]) for (let i = 0; i < a.length; i++) b[k].push(a[i]);
  }
  let base = new T.Matrix4();
  const at = (x, y, z, ry = 0, rx = 0, rz = 0) => new T.Matrix4().multiplyMatrices(base, new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z));
  function box(layer, mat, w, h, d, x, y, z, ry, rx, rz) {
    const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) { const f = s[i >> 2]; uv.setXY(i, uv.getX(i) * f[0], uv.getY(i) * f[1]); }
    push(layer, mat, g, at(x, y, z, ry, rx, rz));
  }
  const cyl = (layer, mat, r1, r2, h, x, y, z, seg = 14) => push(layer, mat, new T.CylinderGeometry(r1, r2, h, seg), at(x, y, z));
  const ball = (layer, mat, r, x, y, z, sy = 1) => push(layer, mat, new T.SphereGeometry(r, 14, 10), at(x, y, z).multiply(new T.Matrix4().makeScale(1, sy, 1)));
  function poly(layer, mat, pts, y) {        // flat areas; ceilings are the same sheet seen from below (double sided)
    const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], -p[1]))), g = new T.ShapeGeometry(sh);
    push(layer, mat, g, at(0, y, 0, 0, -Math.PI / 2));
  }
  // photo surface: w x h panel centred at x,y,z, facing a direction (0 faces +z, 90 faces +x, 180 faces -z, 270 faces -x)
  function pic(layer, name, w, h, x, y, z, face, o = {}) {
    const m = o.glow ? new T.MeshBasicMaterial({ map: photoTex(name), color: new T.Color(o.tint || 0xffffff).convertSRGBToLinear(), toneMapped: false }) : S({ map: photoTex(name), roughness: o.r || .7, color: new T.Color(o.tint || 0xffffff).convertSRGBToLinear() });
    const me = new T.Mesh(new T.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.rotation.y = face * rad; layers[layer].add(me);
  }

  // ---------- shell ----------
  poly('shell', 'planks', P.floorMain, 0, 1); poly('shell', 'planks', [[3, 17.94], [11.9, 17.94], ...P.floorFn.slice(2)], 0, 1);
  poly('shell', 'darkTile', P.barFloor, .006, 1);
  box('shell', 'pavers', 400, .1, 400, 8, -.12, 14);
  poly('ceiling', 'blackCeil', P.floorMain, H, 0); poly('ceiling', 'blackCeil', [[3, 17.94], [11.9, 17.94], ...P.floorFn.slice(2)], H, 0);
  const obstacles = [];
  const block = (x, z, w, d, rot) => obstacles.push({ x, z, w, d, r: (rot || 0) * rad });
  for (const [x1, z1, x2, z2, m, o = {}] of P.walls) {
    const L = Math.hypot(x2 - x1, z2 - z1), a = -Math.atan2(z2 - z1, x2 - x1), y0 = o.y0 || 0, y1 = o.y1 || H, t = .12;
    box('shell', m, L + (o.y0 || o.y1 ? 0 : t * .8), y1 - y0, t, (x1 + x2) / 2, (y0 + y1) / 2, (z1 + z2) / 2, a);
    if (y0 < 1) block((x1 + x2) / 2, (z1 + z2) / 2, L + t, t, a / rad);
  }
  for (const [x, z, w, d, h, m, r = 0] of P.blocks) { box('shell', m, w, h, d, x, h / 2, z, r * rad); block(x, z, w, d, r); }
  for (const [x1, z1, x2, z2, y0, y1, n, fm = 'frame'] of P.glass) {
    const L = Math.hypot(x2 - x1, z2 - z1), a = -Math.atan2(z2 - z1, x2 - x1), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2, f = .055;
    box('shell', 'glass', L, y1 - y0, .012, cx, (y0 + y1) / 2, cz, a);
    for (let i = 0; i <= n; i++) box('shell', fm, f, y1 - y0, f, x1 + (x2 - x1) * i / n, (y0 + y1) / 2, z1 + (z2 - z1) * i / n, a);
    for (const y of [y0 + f / 2, y1 - f / 2]) box('shell', fm, L, f, f, cx, y, cz, a);
    block(cx, cz, L, .1, a / rad);
  }
  // header over the glass partition, and the open leaf
  box('shell', 'black', 3.8, .4, .12, 9.52, 2.8, 17.98); box('shell', 'frame', .1, 2.6, .19, 7.84, 1.3, 17.96); box('shell', 'paper', .075, .115, .02, 7.71, 1.3, 17.88); for (const [y, h] of [[1.3, 2.6]]) for (const z of [18.06, 18.86]) box('shell', 'frame', .05, h, .06, 8.68, y, z); for (const y of [.05, 2.55]) box('shell', 'frame', .05, .09, .8, 8.68, y, 18.46); box('shell', 'glass', .012, 2.5, .8, 8.68, 1.3, 18.46);
  // dropped ceilings with blue sides
  for (const [x1, z1, x2, z2, h] of P.drops) {
    box('ceiling', 'blue', x2 - x1, H - h, z2 - z1, (x1 + x2) / 2, (H + h) / 2, (z1 + z2) / 2);
    poly('ceiling', 'whiteCeil', [[x1, z1], [x2, z1], [x2, z2], [x1, z2]], h - .006, 0);
  }

  // real surfaces from the photos
  pic('shell', 'logo', 2.4, 1.8, 17.85, 2.0, .066, 0); box('shell', 'black', 3.2, .1, .02, 17.85, .05, .07);
  { const t = photoTex('aus'); t.repeat.set(.86, .36); t.offset.set(.08, .6); const m = new T.Mesh(new T.PlaneGeometry(.85, .62), S({ map: t })); m.position.set(8.92, 1.75, 1.45); m.rotation.y = -Math.PI / 2; layers.shell.add(m); }
  pic('shell', 'pic1', 1.25, .68, 12.75, 1.75, 5.815, 180);
  pic('shell', 'tap1', .8, .95, 6.02, 1.95, 27.62, 228); pic('shell', 'tap2', .95, .95, 3.9, 1.95, 28.72, 180);
  pic('shell', 'paint', .75, .65, 7.68, 1.85, 26.05, 218); pic('shell', 'goldpic', 1.0, .72, 1.97, 1.75, 29.45, 270 + 5);
  pic('shell', 'scroll', 1.4, .55, -.95, 1.9, 24.08, 0); pic('shell', 'horse', 1.5, .68, 11.82, 1.75, 19.6, 270); pic('shell', 'shrine', 1.0, 1.0, 11.95, 2.2, 21.78, 214);
  box('shell', 'purple', .5, 2.6, .06, 11.25, 1.4, 22.25, -.6 + Math.PI); box('shell', 'purple', .35, 2.6, .06, 12.45, 1.4, 21.4, -.6);
  pic('shell', 'green', 1.3, 1.6, 16.73, 1.55, 7.85, 270); pic('shell', 'street', 2.36, 1.56, 16.86, 1.55, 10.9, 270, { glow: 1 });
  pic('shell', 'buddha', 1.86, 1.38, 12.75, 1.65, 18.0, 180, { glow: 1, tint: 0xe8e0d8 });
  for (const [w, h, x, y] of [[2.0, .07, 12.75, .95], [2.0, .07, 12.75, 2.36], [.07, 1.45, 11.78, 1.65], [.07, 1.45, 13.72, 1.65]]) box('shell', 'ledge', w, h, .2, x, y, 17.93);
  pic('shell', 'door', .98, 2.42, 19.56, 1.22, .85, 270, { glow: 1 }); pic('shell', 'street2', 3.1, 1.3, 19.58, 1.65, 4.3, 270, { glow: 1 });
  // ---------- the bar corner, positions solved from the video frames ----------
  const notice = (w, h, x, y, z, face, draw, roll = 0) => { const c = document.createElement('canvas'); c.width = 384; c.height = Math.round(384 * h / w); draw(c.getContext('2d'), c.width, c.height); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; const m = new T.Mesh(new T.PlaneGeometry(w, h), S({ map: t, roughness: .7 })); m.position.set(x, y, z); m.rotation.set(0, face * rad, roll, 'YXZ'); layers.shell.add(m); };
  const print = (g, w, h, rows) => { g.fillStyle = '#f5f4ef'; g.fillRect(0, 0, w, h); for (let i = 0; i < rows; i++) { g.fillStyle = i % 6 === 0 ? '#3d4a52' : '#a3a9ab'; g.fillRect(w * .08, h * (.07 + i * .88 / rows), w * (.35 + rnd() * .48), h * .3 / rows); } };
  const bead = (layer, mat, r, x, y, z) => push(layer, mat, new T.IcosahedronGeometry(r, 0), at(x, y, z)), loop = (layer, mat, R, r, x, y, z, ry, rx) => push(layer, mat, new T.TorusGeometry(R, r, 5, 26), at(x, y, z, ry, rx));
  // post: sign and notices on the front, Under 18 on the lobby side, then the marble panel
  pic('shell', 'post', .5, 1.81, 6.206, 1.705, 15.15, 90, { r: .55, tint: 0xd6cdc4 }); for (const z of [14.89, 15.41]) box('shell', 'black', .03, H, .03, 6.2, 1.5, z);
  box('shell', 'tile', .95, .12, .02, 5.44, 2.55, 15.4); box('shell', 'tile', .95, .17, .02, 5.44, .085, 15.4); pic('shell', 'smallpic', .3, .23, 5.56, 1.515, 15.41, 0);
  notice(.2, .3, 6.04, 1.57, 15.41, 0, (g, w, h) => { g.fillStyle = '#c8202f'; g.fillRect(0, 0, w, h * .56); g.fillStyle = '#12263a'; g.fillRect(0, h * .56, w, h * .44); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 ${h * .07}px Figtree,sans-serif`; g.fillText('UNDER 18', w / 2, h * .09); g.beginPath(); g.arc(w / 2, h * .33, h * .19, 0, 7); g.fill(); g.fillStyle = '#12263a'; g.fillRect(w * .52, h * .27, w * .1, h * .17); g.fillRect(w * .55, h * .19, w * .04, h * .09); g.beginPath(); g.moveTo(w * .33, h * .23); g.lineTo(w * .47, h * .23); g.lineTo(w * .4, h * .33); g.fill(); g.fillRect(w * .39, h * .32, w * .02, h * .1); g.strokeStyle = '#c8202f'; g.lineWidth = h * .028; g.beginPath(); g.arc(w / 2, h * .33, h * .175, 0, 7); g.moveTo(w * .28, h * .22); g.lineTo(w * .72, h * .44); g.stroke(); g.fillStyle = '#fff'; g.font = `600 ${h * .058}px Figtree,sans-serif`; ['No alcohol can be sold', 'or supplied to anyone', "under 18. It's", 'against the law.'].forEach((s, i) => g.fillText(s, w / 2, h * (.66 + i * .078), w * .9)); });
  // counter dressing: skirting, slats standing on the right end, flowers, menus, bell, mats, glasses
  box('shell', 'black', .02, .1, 2.85, 6.2, .05, 13.475);
  for (let i = 0; i < 4; i++) box('shell', 'barwood', .15, 1.51, .045, 6.12, 1.805, 13.25 - i * .15); box('shell', 'barwood', .15, .05, .5, 6.12, 2.585, 13.02); box('shell', 'black', .02, 2.56, .02, 6.2, 1.33, 12.79);
  for (const z of [14.8, 14.3]) { cyl('fixed', 'paper', .035, .04, .16, 6.1, 1.13, z, 14); cyl('fixed', 'paper', .018, .03, .05, 6.1, 1.235, z, 12); for (let i = 0; i < 110; i++) { const a = i * 2.4, q = Math.sqrt(i / 110); bead('fixed', i % 6 ? 'mimosa' : 'greens', .009 + (i % 3) * .003, 6.1 + Math.cos(a) * q * .13, 1.27 + (1 - q) * .14 + (i * 7 % 9) * .011, z + Math.sin(a) * q * .15); } }
  pic('fixed', 'menu', .2, .28, 6.05, 1.2, 14.55, 90); box('fixed', 'paper', .01, .28, .2, 6.04, 1.2, 14.55); cyl('fixed', 'brass', .012, .045, .04, 6.13, 1.075, 14.68, 14);
  box('fixed', 'black', .16, .012, .95, 5.86, 1.056, 13.75); box('fixed', 'meat', .1, .014, .8, 5.86, 1.057, 13.75); cyl('fixed', 'paper', .03, .03, .19, 6.0, 1.145, 13.46, 12); for (let i = 0; i < 8; i++) cyl('fixed', 'glass', .035, .028, .12, 5.93 + (i % 2) * .09, 1.11, 13.2 - (i >> 1) * .1, 9);
  // the room behind the counter: back shelves are the real ones, the rest is built
  pic('shell', 'barback', 2.4, 1.38, 3.47, 2.01, 14.1, 90, { glow: 1 }); box('shell', 'dim', .03, H, 3.3, 3.44, 1.5, 13.7); box('shell', 'splash', .02, .42, 3.2, 3.465, 1.11, 13.7); box('shell', 'dim', 2.8, H, .03, 4.5, 1.5, 15.27); box('shell', 'black', .7, .9, 3.2, 3.8, .45, 13.7);
  for (const y of [1.45, 1.82, 2.19]) { box('shell', 'barwood', 1.9, .025, .22, 4.6, y, 15.14); for (let i = 0; i < 13; i++) { const m = ['botRed', 'black', 'botGreen', 'botAmber'][(i * 3 + Math.round(y * 9)) % 4]; cyl('shell', m, .034, .035, .19, 3.75 + i * .14, y + .108, 15.14, 9); cyl('shell', m, .012, .014, .08, 3.75 + i * .14, y + .24, 15.14, 7); } }
  box('shell', 'splash', 2.6, H, .03, 4.55, 1.5, 12.3); box('shell', 'black', .5, .88, 2.4, 5.42, .44, 13.9); box('shell', 'steel', .52, .03, 2.4, 5.42, .895, 13.9); box('shell', 'greens', .2, .012, .9, 5.5, .915, 13.8);
  for (let i = 0; i < 22; i++) { const z = 15.05 - i * .125, m = ['botGreen', 'botRed', 'black', 'botAmber', 'black'][i * 3 % 5]; cyl('shell', m, .034, .036, .2, 3.68 + (i % 2) * .1, 1.0, z, 9); cyl('shell', m, .012, .016, .09, 3.68 + (i % 2) * .1, 1.145, z, 7); }
  box('shell', 'barwood', 1.3, .03, .3, 4.95, 2.5, 12.47); for (const y of [2.12, 1.76]) { box('shell', 'barwood', 1.3, .03, .3, 4.95, y, 12.47); for (let i = 0; i < 9; i++) { const m = ['botRed', 'botGreen', 'black', 'botAmber'][(i * 3 + (y > 2 ? 1 : 0)) % 4]; cyl('shell', m, .035, .036, .2, 4.4 + i * .135, y + .115, 12.5, 9); cyl('shell', m, .012, .014, .08, 4.4 + i * .135, y + .255, 12.5, 7); } } for (const x of [4.3, 5.6]) box('shell', 'barwood', .03, .78, .3, x, 2.13, 12.47);
  for (let i = 0; i < 9; i++) { cyl('shell', 'glass', .035, .028, .09, 4.4 + i * .135, 1.6, 12.52, 9); cyl('shell', 'steel', .004, .004, .08, 4.4 + i * .135, 1.7, 12.52, 5); } box('shell', 'paper', .26, .3, .12, 4.75, 1.28, 12.38); for (const [y, h] of [[1.07, .32]]) cyl('shell', 'steel', .012, .012, h, 5.35, y, 12.55, 8); push('shell', 'steel', new T.TorusGeometry(.07, .011, 7, 14, Math.PI), at(5.35, 1.23, 12.62, Math.PI / 2));
  // drinks fridge with the cables piled on it, the blue lead on the floor and the folded floor sign
  pic('fixed', 'fridge', .67, 1.67, 6.76, 1.285, 12.688, 0, { r: .35 }); box('fixed', 'lampRed', .07, .02, .01, 7.0, .3, 12.685);
  box('fixed', 'black', .5, .16, .36, 6.72, 2.2, 12.4); box('fixed', 'paper', .22, .07, .2, 6.62, 2.31, 12.5, .4); box('fixed', 'black', .24, .12, .2, 6.9, 2.33, 12.42, -.3); for (let i = 0; i < 9; i++) loop('fixed', i % 3 ? 'black' : 'cable', .1 + (i % 4) * .03, .006, 6.6 + (i * 5 % 9) * .05, 2.28 + (i % 3) * .05, 12.5 + (i % 2) * .08, i * .7, .3 + (i % 5) * .3);
  for (let i = 0; i < 6; i++) loop('fixed', 'cable', .1 + (i % 3) * .03, .006, 6.36 + (i % 2) * .05, .02 + i * .012, 12.98 + (i % 3) * .03, i, Math.PI / 2 - .12 * (i % 3)); box('fixed', 'cable', .008, 1.1, .008, 6.24, .57, 12.72, 0, .06); box('fixed', 'caution', .04, .62, .19, 6.33, .31, 12.78, 0, 0, -.05);
  // tiled pillar: order sign, socket, the big menu, and the shelf with plates and covered baskets
  pic('shell', 'order', .475, .34, 7.57, 1.715, 12.517, 0); box('shell', 'paper', .12, .08, .04, 7.42, 2.2, 12.52);
  const lead = (mat, r, pts) => push('fixed', mat, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), 26, r, 5), at(0, 0, 0));
  lead('cable', .006, [[6.9, 2.36, 12.6], [7.2, 2.42, 12.62], [7.3, 2.1, 12.58], [7.2, 1.85, 12.56], [7.05, 2.05, 12.66], [6.95, 2.2, 12.68]]); lead('black', .005, [[7.42, 2.17, 12.55], [7.3, 1.98, 12.56], [7.18, 2.05, 12.58], [7.0, 2.28, 12.6]]); lead('black', .005, [[6.85, 2.4, 12.6], [7.1, 2.5, 12.6], [7.17, 2.2, 12.57], [7.13, 1.95, 12.55], [7.02, 2.12, 12.62]]);
  pic('shell', 'menu', 1.0, 1.4, 7.948, 1.91, 12.0, 90, { r: .35 });
  cyl('fixed', 'oak', .18, .17, .02, 8.15, .98, 12.05, 24); for (let i = 0; i < 12; i++) cyl('fixed', i % 3 ? 'sage' : 'paper', .125, .1, .013, 8.15, 1.0 + i * .019, 12.05, 22);
  for (const [z, s] of [[12.33, 1], [11.75, .95]]) { cyl('fixed', 'oak', .185 * s, .17 * s, .03, 8.15, .985, z, 26); cyl('fixed', 'paper', .15 * s, .13 * s, .02, 8.15, 1.01, z, 22); for (let i = 0; i < 5; i++) cyl('fixed', 'steel', .055, .04, .04, 8.15 + Math.cos(i * 1.26) * .08, 1.04, z + Math.sin(i * 1.26) * .08, 12); push('fixed', 'gauze', new T.SphereGeometry(.175 * s, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2), at(8.15, 1.005, z)); push('fixed', 'oak', new T.TorusGeometry(.178 * s, .007, 6, 30), at(8.15, 1.005, z, 0, Math.PI / 2)); push('fixed', 'botAmber', new T.TorusGeometry(.05, .005, 6, 18), at(8.15, 1.0 + .168 * s, z, 0, Math.PI / 2)); }
  // tiled wall between the lobby doors and the function room: menu board, cards, notices, door reader
  pic('shell', 'wallmenu', 1.11, 1.05, 6.56, 1.795, 17.42, 180); box('shell', 'boardRed', 1.11, .93, .012, 6.56, .81, 17.427); notice(.34, .25, 6.87, 1.0, 17.415, 180, (g, w, h) => { print(g, w, h, 8); g.fillStyle = '#b3392c'; g.fillRect(w * .58, h * .2, w * .3, h * .55); });
  pic('shell', 'card', .145, .235, 7.31, 2.04, 17.424, 180); pic('shell', 'poster', .33, .465, 7.37, 1.39, 17.424, 180); for (const [x, c, r] of [[7.44, '#e2662b', .42], [7.23, '#a01f33', -.2]]) notice(.155, .2, x, 1.775, 17.422, 180, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(w * .3, h * .2, w * .4, h * .3); g.fillRect(w * .2, h * .62, w * .6, h * .08); }, r);
  notice(.36, .46, 5.76, 1.53, 17.424, 180, (g, w, h) => print(g, w, h, 18)); notice(.3, .42, 5.33, 1.46, 17.424, 180, (g, w, h) => print(g, w, h, 14)); box('shell', 'black', .2, .13, .05, 5.38, 1.75, 17.4); box('shell', 'exit', .05, .01, .01, 5.35, 1.77, 17.37);
  // lobby behind the glass doors
  pic('shell', 'lobby', 1.76, 2.26, 4.9, 1.14, 16.42, 90, { glow: 1, tint: 0xd8d2c8 }); for (const z of [16.34, 16.5]) box('shell', 'steel', .03, .7, .03, 5.0, 1.15, z);
  // vents in the blue sides of the lowered ceiling, speaker over the doorway, camera above the bar
  for (const [x, z, w, d] of [[7.71, 16.5, .02, 1.1], [11.7, 12.96, 1.1, .02]]) { box('ceiling', 'white', w, .17, d, x, 2.8, z); for (let i = 0; i < 3; i++) box('ceiling', 'black', w + (w < .1 ? .01 : -.1), .02, d + (d < .1 ? .01 : -.1), x, 2.75 + i * .05, z); } box('lamps', 'black', .22, .34, .2, 7.88, 2.72, 17.3, .5); cyl('lamps', 'white', .07, .05, .14, 6.38, 2.54, 14.35, 14);
  // kitchen end: the opening, tied curtain, screen case, and the wood wall with shelves of bowls
  box('shell', 'purple', .16, 2.15, .3, 5.93, 1.08, 9.42); box('shell', 'white', .09, .1, 2.2, 5.96, 2.56, 8.15); notice(.42, .34, 5.86, 2.58, 9.95, 90, (g, w, h) => { print(g, w, h, 9); g.strokeStyle = '#a97a35'; g.lineWidth = w * .07; g.strokeRect(0, 0, w, h); });
  for (const X of [6.76, 8.05]) { box('shell', 'black', 1.0, 1.25, .012, X, 1.72, 7.0); for (const y of [1.1, 1.52, 1.94, 2.35]) box('shell', 'barwood', 1.04, .03, .2, X, y, 7.08); for (const s of [-1, 1]) box('shell', 'barwood', .03, 1.28, .2, X + s * .52, 1.72, 7.08); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) cyl('shell', r === 2 && i % 4 < 2 ? 'meat' : 'steel', .07, .05, r === 2 ? .1 : .3, X - .4 + i * .16, 1.115 + r * .42 + (r === 2 ? .05 : .15), 7.1, 10); }  // blinds in the bay window
  for (let i = 0; i < 3; i++) box('shell', 'blind', 1.27, 1.78, .02, -1.33 + i * 1.33, 1.65, 29.93); for (let i = 0; i < 4; i++) box('shell', 'oak', .06, 1.8, .1, -2 + i * 1.33, 1.65, 29.93);
  // mirrors above the bench, real reflections when you are in front of them
  const mirrors = [];
  if (T.Reflector) for (const [x, w] of [[14.55, 3.0], [11.15, 2.5]]) { const r = new T.Reflector(new T.PlaneGeometry(w, 1.25), { clipBias: .003, textureWidth: 768, textureHeight: 384, color: 0x767d80, encoding: T.sRGBEncoding }); r.position.set(x, 1.8, .098); r.visible = false; layers.shell.add(r); mirrors.push(r); }
  for (const [x, w] of [[14.55, 3.0], [11.15, 2.5]]) { box('shell', 'mirror', w, 1.25, .03, x, 1.8, .075); for (const y of [1.13, 2.46]) box('shell', 'ledge', w + .14, .08, .1, x, y, .09); for (const s of [-1, 1]) box('shell', 'ledge', .08, 1.4, .1, x + s * (w / 2 + .03), 1.8, .09); }
  // TV wall beside the folding partition, folding stacks
  box('shell', 'tile', .14, H, 2.0, 9.0, 1.5, 1.0); block(9, 1, .14, 2); box('shell', 'frame', .16, 2.5, .55, 9.0, 1.25, 2.35); block(9, 2.35, .16, .55);
  for (let i = 0; i < 5; i++) box('shell', 'black', .22, 2.48, .02, 9.0, 1.25, 2.13 + i * .11);
  for (let i = 0; i < 6; i++) box('shell', 'black', .02, 2.5, .3, 14.32 + i * .06, 1.25, 6.35);
  // televisions: x,y,z,w,face
  for (const [x, y, z, w, f] of [[9.14, 1.95, 1.05, 1.15, 90], [12.6, 1.95, 6.83, 1.45, 0], [14.72, 1.9, 17.02, 1.1, 236], [3.12, 1.95, 21.7, 1.4, 90], [-1.85, 2.0, 26.9, 1.6, 90]]) { const a = f * rad, dx = Math.sin(a) * .05, dz = Math.cos(a) * .05; box('shell', 'tv', w, w * .57, .05, x + dx, y, z + dz, a); }
  // doors
  for (const [x, z, w, m] of [[5.55, 18.17, 1.3, 'maroon'], [3.42, 18.17, .75, 'white']]) { box('shell', m, w, 2.1, .04, x, 1.05, z); box('shell', 'steel', .03, .12, .05, x + w * .06, 1.05, z + .04); }
  box('shell', 'purple', 2.0, 2.3, .06, 1.2, 1.35, 24.09); box('shell', 'purple', .06, 2.6, 1.7, 8.22, 1.4, 24.4);
  box('shell', 'goldCloth', .02, 1.35, 3.8, 3.09, 1.95, 21.3);
  box('shell', 'screen', 2.3, 1.55, .02, 9.65, 1.85, 22.1, -.13); box('shell', 'white', 2.45, .09, .1, 9.65, 2.66, 22.08, -.13);
  box('shell', 'white', .06, .8, 5.6, 3.08, 0, 21);
  // kitchen opening
  box('shell', 'black', .04, 2.2, 2.05, 5.8, 1.1, 10.47);
  // Drinks board, planter greenery
  pic('ceiling', 'drinks', 2.0, .75, 16.62, 2.2, 4.4, 90, { r: .5 }); pic('shell', 'green', 1.45, 1.35, 16.44, 1.78, 5.45, 270); pic('shell', 'green', 1.45, 1.35, 16.44, 1.78, 4.0, 270); pic('shell', 'green', 1.45, 1.35, 16.6, 1.78, 5.45, 90);
  box('shell', 'black', .04, 1.4, 2.9, 16.52, 1.78, 4.72);
  box('shell', 'paint', .02, H, 2.0, 8.92, 1.5, 1.0);
  // exit signs
  const exitFace = new T.MeshBasicMaterial({ toneMapped: false, map: canvasTex(350, 160, 1, 1, (g, w, h) => { g.fillStyle = '#0f9b57'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 104px Figtree,Arial,sans-serif'; g.fillText('EXIT', w / 2, h * .54); }) });
  for (const [x, y, z, f] of [[16.45, 2.75, 1.2, 270], [5.04, 2.44, 16.5, 90], [10.4, 2.74, 15.5, 270]]) { box('shell', 'exit', .36, .17, .04, x, y, z, f * rad); const e = new T.Mesh(new T.PlaneGeometry(.35, .16), exitFace); e.position.set(x + Math.sin(f * rad) * .022, y, z + Math.cos(f * rad) * .022); e.rotation.y = f * rad; layers.shell.add(e); }

  // ---------- built-in joinery ----------
  for (const f of P.fixed) {
    const r = (f.rot || 0) * rad, h = f.top ? f.h - .05 : f.h; box('fixed', f.m, f.w, h, f.d, f.x, h / 2, f.z, r);
    if (f.top) box('fixed', f.top, f.w + .05, .05, f.d + .05, f.x, f.h - .025, f.z, r);
    block(f.x, f.z, f.w, f.d, f.rot);
  }
  box('fixed', 'steel', .42, .02, .36, 16.95, .925, 5.4); box('fixed', 'glass', .6, .4, 1.5, 19.05, 1.15, 4.3);

  // ---------- lamps and services ----------
  const chain = (x, z, y, top) => cyl('lamps', 'brass', .008, .008, top - y, x, (y + top) / 2, z, 5);
  function lantern(x, z, y, mat, n, r = .1, spread = .26, top = H) {
    chain(x, z, y, top); cyl('lamps', 'brass', .06, .04, .05, x, y + .02, z);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4, X = x + Math.cos(a) * spread, Z = z + Math.sin(a) * spread, Y = y - .1 - (i % 2) * .1; ball('lamps', mat, r, X, Y, Z, 1.15); cyl('lamps', 'brass', r * .5, r * .3, .05, X, Y + r * 1.15, Z, 8); cyl('lamps', 'brass', r * .3, .005, .09, X, Y - r * 1.3, Z, 8); cyl('lamps', 'brass', .006, .006, .14, X, Y + r * 1.8, Z, 4); }
  }
  lantern(11.9, 3.0, 2.45, 'lampBlue', 6, .11, .33); lantern(16.0, 4.0, 2.25, 'lampAmber', 4, .08, .15, 2.62); lantern(13.6, 9.3, 2.45, 'lampBlue', 5, .1, .3); lantern(9.9, 10.4, 2.5, 'lampAmber', 4, .08, .15);
  lantern(8.37, 16.17, 2.5, 'lampAmber', 4, .08, .14); lantern(12.3, 14.8, 2.45, 'lampBlue', 6, .09, .3); lantern(15.3, 13.9, 2.4, 'lampAmber', 4, .09, .18);
  lantern(9.4, 19.9, 2.5, 'lampPink', 1, .17, 0); lantern(6.0, 20.6, 2.4, 'lampRed', 3, .1, .16); lantern(4.4, 25.4, 2.4, 'lampAmber', 5, .12, .26); lantern(.6, 26.6, 2.4, 'lampAmber', 5, .1, .26);
  ball('lamps', 'lampPink', .1, 17.0, 2.1, 2.95); push('lamps', 'wire', new T.IcosahedronGeometry(.3, 1), at(17.0, 2.1, 2.95)); M.wire = new T.MeshStandardMaterial({ color: 0xc79a72, wireframe: true }); chain(17.0, 2.95, 2.4, 2.62);
  const track = (x1, z1, x2, z2, n) => { const L = Math.hypot(x2 - x1, z2 - z1), a = -Math.atan2(z2 - z1, x2 - x1); box('lamps', 'black', L, .035, .035, (x1 + x2) / 2, H - .1, (z1 + z2) / 2, a); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t; cyl('lamps', 'black', .035, .035, .16, x, H - .22, z, 10); cyl('lamps', 'spot', .03, .03, .01, x, H - .305, z, 10); } };
  track(9.6, 1.7, 16.2, 1.7, 5); track(9.6, 4.9, 16.2, 4.9, 5); track(8, 7.5, 16.2, 7.5, 6); track(6.2, 11.1, 16.2, 11.1, 6); track(9.7, 14.2, 13.6, 14.2, 3); track(4, 19, 11, 19, 4); track(3.6, 23, 7.6, 23, 2); track(-1.4, 25.2, 5, 25.2, 4); track(-1.4, 28.2, 1.6, 28.2, 2);
  const pipe = (x1, z1, x2, z2, r) => { const L = Math.hypot(x2 - x1, z2 - z1); push('lamps', 'blackPlastic', new T.CylinderGeometry(r, r, L, 12), new T.Matrix4().makeRotationFromEuler(new T.Euler(0, -Math.atan2(z2 - z1, x2 - x1), Math.PI / 2, 'YXZ')).setPosition((x1 + x2) / 2, H - .14 - r, (z1 + z2) / 2)); };
  pipe(6, 8.8, 16.6, 8.8, .04); pipe(6, 10.2, 16.6, 10.2, .03); pipe(3.2, 24.5, -1.9, 26.2, .11); pipe(3.2, 20, 11.6, 21.4, .05); pipe(8, 23.6, 2, 27.6, .06); pipe(9.2, 3.4, 16.3, 3.4, .03);
  for (const [x, z, h] of [[17.4, 1.0, 2.62], [18.7, 1.0, 2.62], [17.4, 3.6, 2.62], [18.6, 3.6, 2.62], [18.0, 5.4, 2.62], [5.7, 16.3, 2.61], [7.1, 16.6, 2.61], [6.75, 14.2, 2.61], [8.6, 13.4, 2.61], [6.6, 3.0, 2.5]]) cyl('lamps', 'spot', .06, .06, .015, x, h - .02, z, 16);

  // ---------- commit merged geometry ----------
  function commit(which, group) {
    for (const k in bins) {
      const [layer, mat] = k.split('|'); if (which && layer !== which) continue; const b = bins[k], g = new T.BufferGeometry(); delete bins[k];
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      const m = new T.Mesh(g, M[mat]); if (mat === 'glass') m.renderOrder = 3; if (mat === 'shadow') m.renderOrder = 1;
      m.castShadow = !/glass|shadow|spot|lamp|blind|bulb|lantern|led|dance/.test(mat) && layer !== 'ceiling' && layer !== 'lamps'; m.receiveShadow = !/shadow|glass/.test(mat); m.name = mat; (group || layers[layer]).add(m);
    }
  }
  // hex colours are sRGB, the renderer works in linear light
  for (const k in M) M[k].color.convertSRGBToLinear();
  commit();

  // ---------- loose furniture: rebuilt for every layout ----------
  const lay = 'loose', PI = Math.PI;
  function withBase(x, z, r, fn, y = 0) { const o = base; base = new T.Matrix4().multiplyMatrices(o, new T.Matrix4().makeRotationY(r).setPosition(x, y, z)); fn(); base = o; }
  const blob = (x, z, w, d) => push(lay, 'shadow', new T.PlaneGeometry(w, d), at(x, .012, z, 0, -PI / 2));
  const pip = (mat, r, x, y, z, sy = 1) => push(lay, mat, new T.IcosahedronGeometry(r, 1), at(x, y, z).multiply(new T.Matrix4().makeScale(1, sy, 1)));      // cheap ball
  const b3 = (mat, w, h, d, x, y, z, ry, rx, rz) => box(lay, mat, w, h, d, x, y, z, ry, rx, rz), c3 = (mat, r1, r2, h, x, y, z, seg) => cyl(lay, mat, r1, r2, h, x, y, z, seg);
  let signs = null;
  function sign(text, w, h, x, y, z, bg = '#fbf8f1', fg = '#17323f') {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const L = text.split('\n'); let fs = Math.min(c.height / L.length * .62, 150); g.font = `600 ${fs}px Figtree,sans-serif`; const wide = Math.max(...L.map(t => g.measureText(t).width)); if (wide > 460) { fs *= 460 / wide; g.font = `600 ${fs}px Figtree,sans-serif`; }
    L.forEach((t, i) => g.fillText(t, 256, c.height / 2 + (i - (L.length - 1) / 2) * fs * 1.25));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; const m = new T.Mesh(new T.PlaneGeometry(w, h), S({ map: t, roughness: .7 })); m.applyMatrix4(at(x, y, z)); signs.add(m);
  }
  const chairs = {
    w() { c3('chairWhite', .205, .195, .035, 0, .455, 0, 18); for (const sx of [-1, 1]) { b3('chairWhite', .03, .46, .03, sx * .155, .225, -.14, 0, .07, sx * .06); b3('chairWhite', .03, .84, .03, sx * .175, .415, .175, 0, .11); b3('chairWhite', .02, .02, .32, sx * .165, .2, .01); b3('chairWhite', .13, .15, .02, sx * .15, .765, .222, sx * .5, .12); } b3('chairWhite', .2, .15, .02, 0, .765, .252, 0, .12); },
    k() { b3('blackLeather', .46, .08, .44, 0, .45, -.01); b3('blackLeather', .44, .44, .055, 0, .67, .24, 0, .2); for (const sx of [-1, 1]) { b3('blackLeather', .04, .2, .34, sx * .225, .54, .09, 0, .35); for (const sz of [-1, 1]) b3('black', .022, .43, .022, sx * .2, .21, sz * .19, 0, -sz * .12); } },
    g() { b3('sage', .48, .1, .48, 0, .43, 0); b3('sage', .48, .46, .07, 0, .7, .24, 0, .16); for (const sx of [-1, 1]) { b3('sage', .05, .16, .36, sx * .23, .52, .06, 0, .25); for (const sz of [-1, 1]) b3('maroon', .035, .4, .035, sx * .19, .2, sz * .18, 0, -sz * .08); } },
    s() { c3('creamLeather', .2, .2, .07, 0, .67, 0, 20); b3('wood', .44, .2, .04, 0, .87, .2, 0, .1); b3('creamLeather', .3, .14, .03, 0, .88, .17, 0, .1); for (const sx of [-1, 1]) { b3('wood', .035, .3, .16, sx * .2, .78, .12); for (const sz of [-1, 1]) b3('wood', .035, .65, .035, sx * .15, .32, sz * .15, 0, -sz * .08); } },
    q() { b3('blackLeather', .48, .12, .5, 0, .46, 0); b3('blackLeather', .48, .5, .07, 0, .74, .26, 0, .18); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b3('black', .025, .42, .025, sx * .2, .21, sz * .2); },
    arm() { b3('blackLeather', .5, .22, .6, 0, .33, -.02); b3('blackLeather', .56, .72, .16, 0, .66, .32, 0, .25); for (const sx of [-1, 1]) { b3('blackLeather', .15, .5, .72, sx * .33, .27, 0); push(lay, 'blackLeather', new T.CylinderGeometry(.09, .09, .72, 12), at(sx * .33, .53, 0, 0, PI / 2)); } },
  };

  // ---------- event pieces. Local space, front faces +z ----------
  const FOOD = ['meat', 'leaf', 'white', 'orange', 'greens', 'creamLeather', 'meat', 'greens'], PARTY = ['coral', 'gold', 'plum', 'sky', 'white'], BLOOM = ['ivory', 'blush', 'rose', 'greens', 'leaf'];
  const candle = (x, y, z) => { c3('white', .022, .022, .09, x, y + .045, z, 8); pip('bulb', .014, x, y + .11, z, 1.7); };
  const wineglass = (x, y, z) => { c3('glass', .032, .024, .09, x, y + .13, z, 8); c3('steel', .004, .004, .08, x, y + .045, z, 5); c3('steel', .028, .028, .004, x, y + .003, z, 8); };
  const flowers = (r, x, y, z, n = 26) => { for (let i = 0; i < n; i++) { const a = i * 2.4, h = 1 - i / n * 1.5, q = Math.sqrt(Math.max(.05, 1 - h * h)); pip(BLOOM[i % 5], r * .28, x + Math.cos(a) * r * q, y + h * r * .8, z + Math.sin(a) * r * q); } };
  const clothTable = (w, d, h, mat = 'ivory') => { b3(mat, w, h, d, 0, h / 2, 0); blob(0, 0, w + .5, d + .5); };
  const chafing = (w, y) => { const n = Math.max(1, Math.floor((w - .1) / .64)); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * w; b3('steel', .5, .1, .34, x, y + .16, 0); b3('black', .44, .05, .28, x, y + .03, 0); push(lay, 'steel', new T.CylinderGeometry(.17, .17, .5, 14, 1, false, 0, PI), at(x, y + .21, 0, 0, 0, PI / 2)); c3('black', .02, .02, .05, x, y + .4, 0, 8); } };
  const ITEM = {
    high() { blob(0, 0, 1, 1); c3('ivory', .3, .3, .035, 0, 1.09, 0, 24); c3('ivory', .29, .12, .55, 0, .8, 0, 20); c3('ivory', .12, .29, .53, 0, .27, 0, 20); candle(0, 1.11, 0); wineglass(.14, 1.11, .06); wineglass(-.1, 1.11, .12); },
    fridge(o) {
      const { w, d } = o, h = 2; blob(0, 0, w + .3, d + .4); b3('black', w, .42, d, 0, .21, 0); b3('steel', w, h - .42, .04, 0, (h + .42) / 2, -d / 2 + .02); for (const s of [-1, 1]) b3('black', .035, h, d * .8, s * (w / 2 - .018), h / 2, -d * .1);
      b3('black', w, .3, d * .75, 0, h - .15, -d * .12); b3('spot', w - .1, .02, .05, 0, h - .31, .05); sign(o.t || 'Fresh', w - .12, .2, 0, h - .15, d * .255 + .004, '#17323f', '#fff');
      [.43, .78, 1.13, 1.46].forEach((y, r) => { const D = d * (r ? .55 : .85), z = -d / 2 + .04 + D / 2, n = Math.round(w / .2); if (r) b3('glass', w - .08, .015, D, 0, y - .01, z), b3('steel', w - .08, .03, .015, 0, y, z + D / 2); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * (w - .12), m = FOOD[(i + r * 3 + (o.s || 0)) % 8]; b3('chairWhite', .165, .05, D * .84, x, y + .03, z); for (let k = 0; k < 3; k++) pip(m, .062, x + (k % 2 - .5) * .05, y + .075, z + (k - 1) * D * .25, .7); } });
    },
    cooler(o) { const { w, d } = o; blob(0, 0, w + .3, d + .4); b3('steel', w, .7, d, 0, .35, 0); b3('black', w + .04, .06, d + .04, 0, .73, 0); const nx = Math.round(w / .3), nz = Math.round(d / .3); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const x = ((i + .5) / nx - .5) * (w - .08), z = ((k + .5) / nz - .5) * (d - .08), m = ['leaf', 'greens', 'orange', 'greens', 'white', 'leaf', 'creamLeather'][(i * 2 + k) % 7]; b3('oak', .27, .08, .27, x, .79, z); for (let q = 0; q < 5; q++) pip(m, .06, x + Math.cos(q * 1.26) * .07, .86, z + Math.sin(q * 1.26) * .07); } },
    sauce(o) { const { w, d } = o; blob(0, 0, w + .3, d + .4); b3('wood', w, .86, d, 0, .43, 0); b3('quartz', w + .04, .04, d + .04, 0, .88, 0); const n = Math.floor(w / .24), m = ['meat', 'orange', 'blackLeather', 'greens', 'creamLeather', 'leaf', 'white', 'maroon']; for (let i = 0; i < n; i++) for (const k of [0, 1]) { const x = ((i + .5) / n - .5) * (w - .1); c3('steel', .085, .07, .08, x, .94, -.12 + k * .22, 14); c3(m[(i + k * 3) % 8], .075, .075, .012, x, .978, -.12 + k * .22, 14); } for (const s of [-1, 1]) c3('steel', .015, .015, .5, s * (w / 2 - .06), 1.15, .1, 8); b3('glass', w, .01, .4, 0, 1.4, .08, 0, .35); sign(o.t || 'Sauce bar', .95, .26, 0, .52, d / 2 + .004, '#a82a1c', '#fff'); },
    buffet(o) { clothTable(o.w, o.d, .88); chafing(o.w - .5, .88); for (let i = 0; i < 2; i++) c3('chairWhite', .13, .13, .16, o.w / 2 - .18, .96, (i - .5) * .34, 18); },
    chafers(o) { chafing(o.w, .92); },
    dessert(o) { const n = Math.round(o.w / .36); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * o.w, h = i % 2 ? .1 : .22; c3('steel', .02, .06, h, x, .92 + h / 2, 0, 10); c3('chairWhite', .15, .15, .012, x, .93 + h, 0, 20); for (let k = 0; k < 7; k++) pip(['blush', 'maroon', 'orange', 'ivory'][(i + k) % 4], .035, x + (k ? Math.cos(k) * .09 : 0), .965 + h, k ? Math.sin(k) * .09 : 0); } },
    drinks(o) { const { w, d } = o; clothTable(w, d, .9, o.m || 'ivory'); for (const s of [-1, 1]) { const X = s * w * .3; c3('steel', .2, .16, .22, X, 1.01, -.06, 20); c3('white', .19, .19, .02, X, 1.11, -.06, 16); for (let i = 0; i < 5; i++) { const x = X + Math.cos(i * 1.256) * .1, z = -.06 + Math.sin(i * 1.256) * .1; c3(i % 2 ? 'leaf' : 'maroon', .035, .035, .2, x, 1.17, z, 9); c3('gold', .013, .018, .1, x, 1.31, z, 7); } } for (let i = 0; i < 9; i++) wineglass((i % 3 - 1) * .09, .9, .02 + Math.floor(i / 3) * .08); },
    dj(o) { const w = o.w - .7; blob(0, 0, o.w + .3, o.d + .3); b3('black', w, .95, .5, 0, .475, 0); b3('led', w - .1, .03, .01, 0, .82, .256); b3('led', w - .1, .03, .01, 0, .16, .256); sign(o.t || "Marko's", w * .6, .26, 0, .5, .256, '#5c2a87', '#fff'); b3('blackPlastic', .9, .07, .36, 0, .985, 0); for (const s of [-1, 1]) { c3('steel', .13, .13, .015, s * .27, 1.03, .02, 24); b3('black', .32, .62, .32, s * (o.w / 2 - .16), 1.52, 0); c3('blackPlastic', .02, .02, 1.2, s * (o.w / 2 - .16), .6, 0, 8); c3('blackPlastic', .18, .2, .03, s * (o.w / 2 - .16), .02, 0, 12); } b3('tv', .34, .22, .015, 0, 1.13, -.12, 0, -.2); },
    speaker() { b3('black', .34, .7, .34, 0, 1.35, 0); c3('blackPlastic', .02, .02, 1, 0, .5, 0, 8); c3('blackPlastic', .2, .22, .03, 0, .02, 0, 12); },
    mic() { c3('steel', .012, .012, 1.4, 0, .7, 0, 8); c3('black', .14, .15, .02, 0, .01, 0, 16); pip('black', .035, 0, 1.45, .03, 1.3); },
    dance(o) { b3('dance', o.w, .018, o.d, 0, .012, 0); for (const s of [-1, 1]) { b3('steel', o.w + .06, .022, .04, 0, .012, s * o.d / 2); b3('steel', .04, .022, o.d, s * o.w / 2, .012, 0); } },
    runner(o) { b3('ivory', o.w, .008, o.d, 0, .01, 0); },
    arch() { const R = 1.02, H1 = 1.12; for (const s of [-1, 1]) c3('gold', .02, .02, H1, s * R, H1 / 2, 0, 8); push(lay, 'gold', new T.TorusGeometry(R, .02, 8, 40, PI), at(0, H1, 0)); for (let i = 0; i < 120; i++) { const t = i / 119, L = t < .22 ? null : 1, a = (t - .22) / .78 * PI, x = L ? Math.cos(a) * -R : -R, y = L ? H1 + Math.sin(a) * R : t / .22 * H1, j = (i * 7 % 11) / 11 - .5; pip(BLOOM[(i * 3 + (i >> 2)) % 5], .05 + (i * 5 % 7) * .008, x + j * .14, y + (i * 3 % 7 / 7 - .5) * .12, (i * 5 % 9 / 9 - .5) * .2); } for (let i = 0; i < 26; i++) pip(BLOOM[i % 5], .06, R + (i * 7 % 11 / 11 - .5) * .18, i / 26 * .55 + .03, (i * 5 % 9 / 9 - .5) * .22); },
    photo(o) { const w = o.w, wed = o.theme === 'wed', C = wed ? BLOOM : PARTY; b3(wed ? 'blush' : 'plum', w, 2.1, .05, 0, 1.08, -.18); for (const s of [-1, 1]) b3('black', .05, .05, .5, s * (w / 2 - .1), .025, 0); for (let i = 0; i < 44; i++) { const t = i / 43, a = t * 2.1, x = -w / 2 + (t < .5 ? 0 : (t - .5) * 2 * w * .8), y = t < .5 ? .15 + t * 3.9 : 2.1 + Math.sin(a * 3) * .05, r = (wed ? .07 : .1) + (i * 7 % 5) * (wed ? .012 : .022); pip(C[(i * 3 + (i >> 1)) % 5], r, x + (i * 5 % 7 / 7 - .5) * .28, y + (i * 3 % 5 / 5 - .5) * .2, -.05 + (i % 3) * .06); } sign(o.t || (wed ? 'Just married' : 'Good times,\ngood team'), w * .5, w * .24, w * .12, 1.35, -.15, wed ? '#f2d5d3' : '#5c2a87', wed ? '#7a3548' : '#fff'); },
    cake() { blob(0, 0, 1.3, 1.3); c3('ivory', .4, .43, .74, 0, .37, 0, 28); [[.2, .16, .74], [.15, .15, .9], [.1, .14, 1.05]].forEach(([r, h, y]) => c3('white', r, r, h, 0, y + h / 2, 0, 26)); for (let i = 0; i < 16; i++) pip(BLOOM[i % 4], .032, Math.cos(i * .5) * (.19 - i * .007), .92 + i * .019, Math.sin(i * .5) * (.19 - i * .007)); flowers(.07, 0, 1.2, 0, 9); },
    gifts(o) { clothTable(o.w, o.d, .78); [[-.5, .3, .22, 'blush'], [-.2, .22, .3, 'white'], [-.42, .16, .4, 'rose']].forEach(([x, s, h, m], i) => { const y = .78 + h / 2 - (i === 2 ? .02 : 0), z = i === 2 ? .17 : -.08; b3(m, s, h, s, x, y, z); b3('gold', .02, h + .004, s + .004, x, y, z); }); b3('white', .34, .02, .24, .25, .79, .08); b3('gold', .14, .008, .015, .3, .806, .1, .5); flowers(.12, .55, .92, -.06, 14); },
    easel(o) { for (const s of [-1, 1]) b3('oak', .035, 1.6, .035, s * .28, .8, 0, 0, -.1); b3('oak', .035, 1.55, .035, 0, .77, -.2, 0, .14); b3('oak', .7, .035, .07, 0, .62, .1); sign(o.t || 'Find your\nseat', .66, .86, 0, 1.08, .06); },
    sofa(o) { const w = o.w; blob(0, 0, w + .4, 1.3); b3('teal', w, .26, .78, 0, .25, 0); b3('teal', w, .5, .2, 0, .56, -.32, 0, -.12); for (const s of [-1, 1]) { b3('teal', .17, .46, .78, s * (w / 2 - .085), .35, 0); b3('tealSeat', w / 2 - .2, .13, .56, s * (w / 4 - .08), .43, .07); } },
    coffee(o) { b3('oak', o.w, .04, o.d, 0, .4, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) b3('black', .03, .38, .03, a * (o.w / 2 - .05), .19, b * (o.d / 2 - .05)); candle(0, .42, 0); wineglass(.2, .42, .08); blob(0, 0, o.w + .3, o.d + .3); },
    plant() { c3('white', .17, .13, .36, 0, .18, 0, 18); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .06 + (i % 5) * .045; pip(i % 3 ? 'leaf' : 'greens', .09, Math.cos(a) * r, .5 + (i / 26) * .75, Math.sin(a) * r, 1.5); } blob(0, 0, .7, .7); },
    pedestal(o) { const h = o.h || .85, w = o.w * .87; b3('white', w, h, w, 0, h / 2, 0); flowers(o.r || .2, 0, h + (o.r || .2) * .75, 0, 44); blob(0, 0, .6, .6); },
    drape(o) { const n = Math.round(o.w / .16); for (let i = 0; i < n; i++) c3('ivory', .085, .095, 2.35, ((i + .5) / n - .5) * o.w, 1.18, i % 2 ? .02 : -.02, 9); b3('gold', o.w + .1, .03, .03, 0, 2.38, 0); },
    football() { blob(0, 0, 1.8, 1.1); b3('wood', 1.4, .24, .74, 0, .76, 0); b3('greens', 1.24, .012, .58, 0, .87, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) b3('black', .08, .66, .08, a * .6, .33, b * .28); for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .155; push(lay, 'steel', new T.CylinderGeometry(.008, .008, 1.15, 6), at(x, .93, (i % 2 ? .1 : -.1), 0, PI / 2)); for (let k = -1; k < 2; k++) b3(i % 2 ? 'meat' : 'sky', .025, .1, .04, x, .91, k * .17); } },
    arcade(o) { b3('black', .68, 1.75, .6, 0, .875, -.05); b3('plum', .02, 1.7, .66, -.35, .87, 0); b3('plum', .02, 1.7, .66, .35, .87, 0); b3('led', .54, .42, .01, 0, 1.3, .256, 0, -.1); b3('blackPlastic', .66, .06, .3, 0, 1.0, .3); pip('coral', .035, -.15, 1.08, .3); for (let i = 0; i < 3; i++) c3('gold', .025, .025, .02, .05 + i * .09, 1.04, .3, 10); sign(o.t || 'Play', .56, .16, 0, 1.62, .256, '#c2453a', '#fff'); blob(0, 0, 1.1, 1.1); },
    trays() { for (const s of [-1, 1]) b3('steel', .03, 1.5, .5, s * .28, .75, 0); for (let i = 0; i < 7; i++) { b3('steel', .54, .012, .48, 0, .2 + i * .19, 0); if (i % 3 !== 1) b3('orange', .46, .025, .4, 0, .222 + i * .19, .02); } sign('Trays back here', .6, .18, 0, 1.62, .2, '#17323f', '#fff'); b3('steel', .6, .02, .5, 0, 1.51, 0); blob(0, 0, .9, .8); },
    signing(o) { clothTable(o.w, o.d, .76); b3('white', .36, .02, .25, 0, .77, .02); flowers(.1, .28, .85, -.06, 12); },
    tray() { for (let i = 0; i < 8; i++) b3('orange', .42, .018, .3, 0, 1.09 + i * .02, 0); },
  };
  // what stands on a table, given each place [x,z] and the way it faces
  function dressTable(kind, w, d, covers, top, toFloor) {
    const long = Math.max(w, d), axis = (o, y, f) => w >= d ? f(o, y, 0) : f(0, y, o);
    if (kind === 'wedding') b3('ivory', w + .03, toFloor ? .74 : .26, d + .03, 0, toFloor ? .39 : .64, 0);
    for (const [x, z, dx, dz] of covers) {
      const p = .17, X = x + dx * p, Z = z + dz * p, nx = -dz, nz = dx;
      if (kind === 'drinks') { wineglass(x + dx * .12, top, z + dz * .12); continue; }
      if (kind === 'hotpot') { c3('chairWhite', .06, .04, .05, x + dx * .1, top + .025, z + dz * .1, 14); c3('orange', .032, .025, .02, x + dx * .1 + nx * .12, top + .012, z + dz * .1 + nz * .12, 10); continue; }
      if (kind === 'wedding') c3('gold', .145, .145, .006, X, top + .004, Z, 22);
      c3('chairWhite', .122, .1, .012, X, top + .012, Z, 20); b3(kind === 'wedding' ? 'blush' : 'coral', .07, .012, .15, X, top + .024, Z, Math.atan2(dx, dz)); wineglass(X + nx * .15 + dx * .1, top, Z + nz * .15 + dz * .1);
    }
    if (kind === 'hotpot') { const n = potsOn(long); for (let i = 0; i < n; i++) axis(((i + .5) / n - .5) * long, top, (x, y, z) => {
      b3('black', .3, .05, .3, x, y + .025, z); c3('steel', .15, .14, .1, x, y + .1, z, 26); for (const [m, a] of [['brothRed', 0], ['brothCream', PI]]) push(lay, m, new T.CylinderGeometry(.14, .14, .01, 16, 1, false, a, PI), at(x, y + .147, z)); b3('steel', .012, .02, .28, x, y + .148, z); for (const s of [-1, 1]) b3('black', .05, .02, .07, x + s * .17, y + .13, z);
      for (const s of [-1, 1]) axis(s * .3, 0, (ax, _, az) => { c3('chairWhite', .1, .08, .012, x + ax, y + .008, z + az, 16); for (let k = 0; k < 5; k++) pip(s < 0 ? 'meat' : k % 2 ? 'greens' : 'leaf', .032, x + ax + Math.cos(k * 1.26) * .045, y + .03, z + az + Math.sin(k * 1.26) * .045, .6); }); }); }
    else if (kind === 'wedding') { const n = Math.round(long / .085); for (let i = 0; i < n; i++) { const o = ((i + .5) / n - .5) * (long - .2); axis(o, top, (x, y, z) => { const j = (i * 7 % 5 - 2) * .02; pip(i % 2 ? 'leaf' : 'greens', .042, x + (w < d ? j : 0), y + .03, z + (w < d ? 0 : j), .7); if (i % 4 === 0) pip(BLOOM[(i >> 2) % 3], .045, x + (w < d ? -j : 0), y + .07, z + (w < d ? 0 : -j)); if (i % 12 === 6) candle(x + (w < d ? .1 : 0), y, z + (w < d ? 0 : .1)); }); } }
    else if (kind === 'banquet') { const n = Math.max(1, Math.round(long / .9)); for (let i = 0; i < n; i++) axis(((i + .5) / n - .5) * long, top, (x, y, z) => { if (i % 2) { c3('steel', .07, .05, .1, x, y + .05, z, 14); for (let k = 0; k < 6; k++) pip(k % 2 ? 'leaf' : 'greens', .045, x + Math.cos(k) * .05, y + .13, z + Math.sin(k) * .05); } else { candle(x, y, z); candle(x + .05, y, z + .05); } }); }
    else candle(0, top, 0);
  }
  const potsOn = long => Math.max(1, Math.round(long / 1.42));

  let looseObs = [], group = 0, layout = null;
  const looseBlock = (x, z, w, d, r) => looseObs.push({ x, z, w, d, r, g: group });
  function setLayout(L) {
    if (L === layout) return; layout = L;
    for (const m of [...layers.loose.children]) { layers.loose.remove(m); m.geometry.dispose(); if (m.userData.own) { m.material.map.dispose(); m.material.dispose(); } }
    signs = new T.Group(); looseObs = []; L.chairList = []; group = 0; const st8 = { seats: 0, lounge: 0, pots: 0, length: 0, chairs: {} }, v = new T.Vector3(), scope = L.scope || 0;
    const count = (z, n, soft) => { if (z >= scope) st8[soft ? 'lounge' : 'seats'] += n; };
    const seat = (x, z, r, st, y = 0) => { withBase(x, z, r, () => { blob(0, 0, st === 'arm' ? 1.1 : .75, st === 'arm' ? 1.1 : .75); chairs[st](); }, y); L.chairList.push([x, z, r, st]); if (z >= scope) st8.chairs[st] = (st8.chairs[st] || 0) + 1; };
    const place = (lx, lz, lr, st) => { v.set(lx, 0, lz).applyMatrix4(base); const r = lr + Math.atan2(base.elements[8], base.elements[0]), o = base; base = new T.Matrix4(); seat(v.x, v.z, r, st, v.y); base = o; looseBlock(v.x, v.z, .4, .4, r); };
    for (const [x, z, w, d, top, [n, s, e, wst], st, rot = 0, dress, bench = [0, 0, 0, 0], y = 0] of L.tables) {
      group++; const covers = [];
      withBase(x, z, rot * rad, () => {
        blob(0, 0, w + .5, d + .5); b3(top, w, .045, d, 0, .735, 0);
        const long = Math.max(w, d), k = Math.max(1, Math.round(long / 1.5));
        if (top === 'slat') { b3('chairWhite', w - .06, .09, d - .06, 0, .67, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) b3('chairWhite', .095, .71, .095, a * (w / 2 - .06), .355, b * (d / 2 - .06)); }
        else if (top === 'cream' || top === 'stoneTop') for (const a of [-1, 1]) for (const b of [-1, 1]) b3(top === 'cream' ? 'maroon' : 'black', .07, .71, .07, a * (w / 2 - .07), .355, b * (d / 2 - .07));
        else for (let i = 0; i < k; i++) { const o = ((i + .5) / k - .5) * long, X = w > d ? o : 0, Z = w > d ? 0 : o; c3('black', .035, .035, .68, X, .37, Z, 10); c3('black', .1, .25, .05, X, .03, Z, 24); }
        const row = (n, len, f) => { for (let i = 0; i < n; i++) f(((i + .5) / n - .5) * len); };
        const sides = [[w, o => [o, -d / 2, 0, 1], o => place(o, -d / 2 - .2, PI, st)], [w, o => [o, d / 2, 0, -1], o => place(o, d / 2 + .2, 0, st)], [d, o => [w / 2, o, -1, 0], o => place(w / 2 + .2, o, PI / 2, st)], [d, o => [-w / 2, o, 1, 0], o => place(-w / 2 - .2, o, -PI / 2, st)]];
        [n, s, e, wst].forEach((q, i) => { row(q, sides[i][0], o => { sides[i][2](o); covers.push(sides[i][1](o)); }); row(bench[i], sides[i][0], o => covers.push(sides[i][1](o))); });
        if (dress) dressTable(dress, w, d, covers, .76, y > 0);
        if (z >= scope) st8.length += long; if (dress === 'hotpot') st8.pots += potsOn(long);
      }, y);
      count(z, covers.length, dress === 'drinks'); looseBlock(x, z, w, d, rot * rad);
    }
    for (const [x, z, dia, n] of L.rounds) { group++; withBase(x, z, 0, () => { blob(0, 0, dia + .6, dia + .6); c3('marble', dia / 2, dia / 2, .04, 0, .74, 0, 40); c3('gold', .08, .3, .7, 0, .36, 0, 20); for (let i = 0; i < n; i++) { const a = i / n * 6.283; place(Math.sin(a) * (dia / 2 + .2), Math.cos(a) * (dia / 2 + .2), a, 'w'); } }); if (z >= scope) st8.length += dia; count(z, n); looseBlock(x, z, dia * .8, dia * .8, 0); }
    for (const [x, z, r, st, soft] of L.seats) { group++; seat(x, z, r * rad, st); count(z, 1, soft); looseBlock(x, z, .42, .42, r * rad); }
    for (const l of L.loose) { group++; const h = l.top ? l.h - .04 : l.h; b3(l.m, l.w, h, l.d, l.x, h / 2 + (l.flat ? .012 : 0), l.z); if (l.top) b3(l.top, l.w + .04, .04, l.d + .04, l.x, l.h - .02, l.z); if (!l.flat) looseBlock(l.x, l.z, l.w, l.d, 0); }
    for (const [k, x, z, r = 0, o = {}] of L.items) { group++; const q = Object.assign({}, P.kinds[k], o); withBase(x, z, r * rad, () => ITEM[k](q), q.y || 0); if (q.seats) count(z, q.seats, 1); if (!q.flat && !q.on) looseBlock(x, z, q.w * (q.round ? .85 : 1), q.d * (q.round ? .85 : 1), r * rad); }
    // strings of bulbs and hanging paper lanterns
    for (const [x1, z1, x2, z2] of L.strings || []) { const n = Math.round(Math.hypot(x2 - x1, z2 - z1) / .4); let q = null; for (let i = 0; i <= n; i++) { const t = i / n, p = [x1 + (x2 - x1) * t, 2.86 - Math.sin(t * PI) * .28, z1 + (z2 - z1) * t]; if (q) { const l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b3('black', l, .008, .008, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, -Math.atan2(p[2] - q[2], p[0] - q[0]), 0, Math.atan2(p[1] - q[1], Math.hypot(p[0] - q[0], p[2] - q[2]))); } if (i && i < n) pip('bulb', .032, p[0], p[1] - .05, p[2], 1.2); q = p; } }
    for (const [x, z, y = 2.45, R = .2] of L.lanterns || []) { c3('black', .004, .004, H - y, x, (H + y) / 2, z, 4); ball(lay, 'lantern', R, x, y, z, .82); for (const s of [-1, 1]) c3('gold', R * .45, R * .45, .03, x, y + s * R * .8, z, 14); c3('meat', .012, .03, .16, x, y - R - .06, z, 8); }
    // things on the counters
    b3('black', .75, .45, .5, 17.45, 1.3, 2.95); b3('steel', .77, .06, .52, 17.45, 1.55, 2.95); for (let i = 0; i < 4; i++) c3('creamLeather', .04, .03, .28, 17.2 + i * .1, 1.72, 2.95, 10); c3('black', .07, .09, .45, 18.0, 1.3, 2.9);
    b3('black', .34, .26, .03, 18.4, 1.28, 3.0, .1); c3('maroon', .16, .17, .08, 19.05, 1.4, 3.7); ball(lay, 'gold', .12, 19.05, 1.53, 3.7, .8); ball(lay, 'gold', .1, 19.05, 1.68, 3.7, 1.2); ball(lay, 'gold', .065, 19.05, 1.84, 3.7); b3('white', .4, .45, .6, 19.05, 1.15, 5.4);
    if (L.asis) {
      b3('plum', .23, .09, .12, 7.98, .805, 12.72, .35); b3('white', .1, .05, .04, 7.98, .87, 12.72, .35);       // tissue box
      for (let i = 0; i < 5; i++) c3('steel', .2, .2, .12, 7.25 - i * .42, .97, 26.12 + i * .42, 18); for (let i = 0; i < 26; i++) c3('glass', .03, .025, .12, 2.5 + i * .08, 1.06, 28.66, 8);
      for (let i = 0; i < 4; i++) ball(lay, 'chairWhite', .16, -1.72, .95, 26.2 + i * .45, .6); ball(lay, 'maroon', .14, -1.72, 1.0, 28.9); ball(lay, 'leaf', .16, -1.72, 1.2, 28.9);
      // artificial smoke-tube plants along the purple curtain
      for (let i = 0; i < 9; i++) { const X = .3 + i * .24; b3('white', .2, .42, .3, X, .21, 24.35); for (let k = 0; k < 9; k++) c3('blackPlastic', .045, .045, .15, X + Math.sin(k * .9 + i) * .05, .48 + k * .13, 24.33, 8); ball(lay, ['lampPink', 'gold', 'purple'][i % 3], .09, X, 1.75, 24.33); }
    }
    if (L.asis || L.scope) {     // Christmas tree on the stage
      c3('leaf', .02, .52, .75, 12.1, .85, 17.25, 16); c3('leaf', .02, .42, .7, 12.1, 1.25, 17.25, 16); c3('leaf', .0, .3, .7, 12.1, 1.65, 17.25, 16);
      for (let i = 0; i < 34; i++) { const h = rnd(), a = rnd() * 6.283, r = .5 * (1 - h) + .03; ball(lay, i % 3 ? 'redLeather' : 'gold', .028, 12.1 + Math.cos(a) * r, .55 + h * 1.35, 17.25 + Math.sin(a) * r); }
    }
    commit('loose'); for (const m of [...signs.children]) { m.userData.own = true; layers.loose.add(m); }
    L.stats = st8;
  }
  // ---------- light ----------
  const env = new T.Scene(); env.background = new T.Color(0x4a4845);
  const panel = (c, i, w, h, x, y, z, rx, ry) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m); };
  panel(0xffe2b8, 6, 1.2, 1.2, -3, 4.4, 0, Math.PI / 2, 0); panel(0xffe2b8, 6, 1.2, 1.2, 3, 4.4, 2, Math.PI / 2, 0); panel(0xffffff, 4, 1, 1, 0, 4.4, -4, Math.PI / 2, 0); panel(0xe2f0ff, 3.4, 5, 3, 8, 1.5, 0, 0, Math.PI / 2); panel(0x6b4f3b, .8, 20, 20, 0, -3, 0, Math.PI / 2, 0); panel(0x8fb0bf, .9, 14, 4, 0, 1, -8, 0, 0); panel(0x8fb0bf, .8, 14, 4, 0, 1, 8, 0, 0);
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture;
  const hemi = new T.HemisphereLight(0xfff4e4, 0x6b5a4c, .34); scene.add(hemi);
  const pts = [[13, 2.5, 3.2, 0xffd9a8, .55, 9], [18, 2.3, 3, 0xe8f2ff, .6, 7], [11, 2.5, 9.5, 0xffdcb0, .6, 11], [15.6, 1.8, 10.8, 0xdcebff, .5, 7], [7.7, 2.3, 14.7, 0xffe0b8, .55, 8], [11.5, 2.4, 15.2, 0xffdcb0, .45, 8], [7.5, 2.4, 20.6, 0xffe2c0, .6, 10], [1.5, 2.3, 27, 0xfff2dd, .6, 9]].map(([x, y, z, c, i, d]) => { const l = new T.PointLight(c, i, d, 1.4); l.position.set(x, y, z); scene.add(l); return l; });
  const sun = new T.DirectionalLight(0xfff3df, .95); sun.position.set(24, 26, 30); sun.target.position.set(9, 0, 14); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });

  const warm = pts.map(p => p.color.clone());
  function setMode(mode, cleared) {           // 'model' looks in from above, 'walk' is inside with the ceiling on
    const inside = mode === 'walk'; layers.ceiling.visible = layers.lamps.visible = inside; layers.loose.visible = !cleared;
    sun.visible = !inside; const tint = layout && layout.light; pts.forEach((p, i) => { p.visible = inside; p.color.copy(warm[i]); if (tint) p.color.lerp(new T.Color(tint), .55); }); hemi.intensity = inside ? .34 : .5;
    scene.background = new T.Color(inside ? 0xcfdde6 : 0x739099); M.pavers.color.set(inside ? 0x8b8f92 : 0x4a626e).convertSRGBToLinear(); sun.shadow.needsUpdate = true;
  }
  // push a walker of radius R out of everything solid
  const R = .22;
  function collide(p, cleared) {
    for (let it = 0; it < 3; it++) for (const list of cleared ? [obstacles] : [obstacles, looseObs]) for (const o of list) {
      const dx = p.x - o.x, dz = p.z - o.z, c = Math.cos(o.r), s = Math.sin(o.r), lx = dx * c - dz * s, lz = dx * s + dz * c, hx = o.w / 2 + R, hz = o.d / 2 + R;
      if (Math.abs(lx) < hx && Math.abs(lz) < hz) { let nx = lx, nz = lz; if (hx - Math.abs(lx) < hz - Math.abs(lz)) nx = Math.sign(lx || 1) * hx; else nz = Math.sign(lz || 1) * hz; p.x = o.x + nx * c + nz * s; p.z = o.z - nx * s + nz * c; }
    }
    return p;
  }
  setLayout(P.asis);
  return { scene, layers, mirrors, setMode, setLayout, collide, solids: cleared => cleared ? obstacles : obstacles.concat(looseObs) };
};
