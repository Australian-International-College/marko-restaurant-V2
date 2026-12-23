{
const $ = id => document.getElementById(id), P = PLACE, rad = Math.PI / 180, main = document.querySelector('main');
const T = P.text || {};                                 // wording a page can replace before this file loads
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
const total = Math.round((area(P.floorMain) + area(P.floorFn)) / 5) * 5;
let mode = 'model', cleared = false, dirty = true;
let page = 'place', wantClear = false, layout = P.asis, design = null, phase = 0, evMode = 'model', fresh = true;      // page: 'place' or 'events'
const spots = () => page === 'events' ? layout.zones : P.rooms;

// ---------- 3D ----------
let gl = null, world = null, cam, orbit; const canvas = $('gl');
try {
  gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, 1.75)); gl.outputEncoding = THREE.sRGBEncoding; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  world = buildScene(gl);
  cam = new THREE.PerspectiveCamera(45, 1, .05, 120); orbit = new THREE.OrbitControls(cam, canvas);
  orbit.maxPolarAngle = 1.45; orbit.minDistance = 4; orbit.maxDistance = 95; orbit.addEventListener('change', () => dirty = true);
  THREE.DefaultLoadingManager.onLoad = () => dirty = true;
} catch (e) { console.error(e); }
const clip = window.THREE ? new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.2) : null;

const you = { x: 18.9, z: 1.1, h: 250, p: -8 };           // the walker: heading in degrees, 0 faces the logo wall
const keys = {}; let path = null, tour = null;
const wrap = d => ((d + 180) % 360 + 360) % 360 - 180;

function homeView(top) {
  const portrait = main.clientWidth < main.clientHeight, d = portrait ? 2.1 : 1, v = page === 'events' && !top && (design.view || [[6.7, 15.6], [21, 24, 35]]);
  if (v) { const [[tx, tz], [x, y, z]] = v; orbit.target.set(tx, 0, tz); cam.position.set(tx + (x - tx) * d, y * d, tz + (z - tz) * d); orbit.update(); dirty = true; return; }
  orbit.target.set(top ? 8.6 : 7.4, 0, top ? 14.4 : 14.8); top ? cam.position.set(8.7, 40 * d, 14.5) : cam.position.set(22 * d, 24 * d, 34 * d); orbit.update(); dirty = true;
}
function eye(x, y, z, h, p, fov) { cam.fov = fov; cam.position.set(x, y, z); cam.rotation.order = 'YXZ'; cam.rotation.set(p * rad, -h * rad, 0); cam.updateProjectionMatrix(); }

// ---------- the walk that was filmed ----------
const poseOf = (path, t) => { let i = 0; while (i < path.length - 2 && path[i + 1][0] < t) i++; const a = path[i], b = path[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return { x: a[1] + (b[1] - a[1]) * k, z: a[2] + (b[2] - a[2]) * k, h: a[3] + wrap(b[3] - a[3]) * k }; };
const NA = 101, NF = 207;
const framePose = i => i < NA ? poseOf(P.walkA, .2 + i * .5) : poseOf(P.walkB, .2 + (i - NA) * .5);
const frameSrc = i => `steps/s${String(i >> 3).padStart(2, '0')}.jpg`;      // eight stills to a sheet, 4 across
const route = Array.from({ length: NF }, (_, i) => framePose(i));
const smooth = u => { let x = 0, z = 0, sx = 0, sy = 0, n = 0; for (let k = -3; k <= 3; k++) { const f = Math.max(0, Math.min(NF - 1, u + k * .5)), i = Math.min(NF - 2, Math.floor(f)), t = f - i, a = route[i], b = route[i + 1], h = (a.h + wrap(b.h - a.h) * t) * rad; x += a.x + (b.x - a.x) * t; z += a.z + (b.z - a.z) * t; sx += Math.sin(h); sy += Math.cos(h); n++; } return { x: x / n, z: z / n, h: Math.atan2(sx, sy) / rad }; };

// ---------- 2D plan ----------
const svg = $('plan'); let turn = false, view = null, fitBox, showDims = true, showPins = true, measuring = false, mpts = [];
const X0 = 19.5;
const makePt = t => t ? (x, z) => [z, X0 - x] : (x, z) => [x, z];
const f2 = n => n.toFixed(3);
function drawPlan(pt, o) {
  const pts = a => a.map(p => pt(p[0], p[1]).map(f2).join(',')).join(' ');
  const rect = (x, z, w, d, r = 0) => { const c = Math.cos(r), s = Math.sin(r); return pts([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c])); };
  let h = '';
  h += `<polygon points="${pts(P.floorMain)}" fill="#d9c3ab"/><polygon points="${pts(P.floorFn)}" fill="#cdb39a"/><polygon points="${pts(P.barFloor)}" fill="#b4b7b9"/>`;
  if (!o.mini) {
    const col = { blueLeather: '#5b8fc4', redLeather: '#b5495d', stage: '#5a5a62', maroon: '#8d6a6a' };
    for (const f of P.fixed) if (f.w > .15 && f.d > .15) h += `<polygon points="${rect(f.x, f.z, f.w, f.d, (f.rot || 0) * rad)}" fill="${col[f.m] || '#efe9de'}" stroke="#17323f" stroke-width=".035"/>`;
    if (!cleared) {
      h += '<g stroke="#17323f" stroke-width=".03">';
      const item = q => { const [k, x, z, r = 0, o = {}] = q, m = Object.assign({}, P.kinds[k], o), c = pt(x, z); h += m.round ? `<circle cx="${f2(c[0])}" cy="${f2(c[1])}" r="${m.w / 2}" fill="${m.c}"/>` : `<polygon points="${rect(x, z, m.w, m.d, r * rad)}" fill="${m.c}"/>`; };
      layout.items.filter(i => P.kinds[i[0]].flat).forEach(item);
      for (const [x, z, r, s] of layout.chairList || []) h += `<polygon points="${rect(x, z, s === 'arm' ? .8 : .42, s === 'arm' ? .8 : .42, r)}" fill="${s === 'w' || s === 's' ? '#fffdf8' : s === 'g' ? '#c3cdbf' : '#59636b'}"/>`;
      for (const l of layout.loose) h += `<polygon points="${rect(l.x, l.z, l.w, l.d)}" fill="${l.flat ? '#8f9497' : '#cfc6b8'}"/>`;
      for (const [x, z, w, d, , , , r = 0] of layout.tables) h += `<polygon points="${rect(x, z, w, d, r * rad)}" fill="#fff"/>`;
      for (const [x, z, d] of layout.rounds) { const c = pt(x, z); h += `<circle cx="${c[0]}" cy="${c[1]}" r="${d / 2}" fill="#fff"/>`; }
      layout.items.filter(i => !P.kinds[i[0]].flat).forEach(item);
      h += '</g>';
    }
  }
  const wl = o.mini ? .3 : .16;
  h += `<g stroke="#17323f" stroke-width="${wl}" stroke-linecap="square">`;
  for (const [a, b, c, d, , q = {}] of P.walls) if (!q.y0) { const [x1, y1] = pt(a, b), [x2, y2] = pt(c, d), win = q.y1; h += `<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}"${win ? ' stroke="#4f91ad"' : ''}/>`; }
  { const [x1, y1] = pt(9, .05), [x2, y2] = pt(9, 2.6); h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
  h += '</g>';
  for (const [x, z, w, d, , , r = 0] of P.blocks) h += `<polygon points="${rect(x, z, w, d, r * rad)}" fill="#17323f"/>`;
  h += `<g stroke="#4f91ad" stroke-width="${o.mini ? .2 : .1}">`;
  for (const [a, b, c, d] of P.glass) { const [x1, y1] = pt(a, b), [x2, y2] = pt(c, d); h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }
  h += '</g>';
  if (o.mini) return h;
  const fs = o.fs, ev = page === 'events';
  const label = (x, z, a, s = 1, w = 600, c = '#10232c') => { const [X, Y] = pt(x, z); return a.map((t, i) => `<text x="${f2(X)}" y="${f2(Y + (i - (a.length - 1) / 2) * fs * 1.2 * s)}" text-anchor="middle" dominant-baseline="middle" font-size="${fs * (i ? .86 : 1) * s}" font-weight="${i ? 500 : w}" fill="${c}" stroke="#f7f4ee" stroke-width="${fs * .28}" stroke-linejoin="round" paint-order="stroke">${t}</text>`).join(''); };
  if (!ev) for (const r of P.rooms) h += `<g data-room="${r.id}" style="cursor:pointer"><polygon points="${pts(r.poly)}" fill="transparent"/></g>`;
  h += label(21.0, 1.2, ['Front door']) + label(2.3, 16.5, ['Hotel lobby']) + label(3.2, 9.2, T.kitchen || ['Kitchen', 'not filmed'], .9, 500, '#5b6b72') + label(4.6, 31.8, ['College Street side']);
  if (showDims && !ev) for (const [a, b, c, d, ox, oz] of [[5.2, 0, 19.5, 0, 0, -.9], [19.5, 0, 19.5, 6.4, turn ? 2.4 : 3.6, 0], [16.8, 6.4, 16.8, 13.8, .9, 0], [-2, 24, -2, 30, -.9, 0], [16.8, 7.25, 5.85, 7.25, 0, 0]]) {
    const [x1, y1] = pt(a + ox, b + oz), [x2, y2] = pt(c + ox, d + oz), L = Math.hypot(c - a, d - b), vx = Math.abs(y2 - y1) > Math.abs(x2 - x1), k = .16, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    h += `<g stroke="#5c2a87" stroke-width=".04"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${[[x1, y1], [x2, y2]].map(([x, y]) => `<line x1="${x - k}" y1="${y + k}" x2="${x + k}" y2="${y - k}" stroke-width=".07"/>`).join('')}</g><text x="${mx}" y="${my}" ${vx ? `transform="rotate(-90 ${mx} ${my})"` : ''} text-anchor="middle" dominant-baseline="middle" font-size="${fs * .95}" font-weight="700" fill="#5c2a87" stroke="#f7f4ee" stroke-width="${fs * .4}" paint-order="stroke">${L.toFixed(1)} m</text>`;
  }
  if (showPins && !ev) P.photos.forEach(([n, x, z, hd, , cap], i) => { const [X, Y] = pt(x, z), [dx, dy] = pt(x + Math.sin(hd * rad), z - Math.cos(hd * rad)), a = Math.atan2(dy - Y, dx - X) / rad, r = fs * .5; h += `<g data-photo="${i}" style="cursor:pointer" transform="translate(${f2(X)} ${f2(Y)})"><title>${cap}</title><path transform="rotate(${a})" d="M0 0 L${r * 2.4} ${-r * 1.2} L${r * 2.4} ${r * 1.2}Z" fill="#5c2a87" opacity=".35"/><circle r="${r}" fill="#5c2a87" stroke="#fff" stroke-width="${r * .22}"/></g>`; });
  if (ev) {
    if (layout.flow) h += `<polyline points="${pts(layout.flow)}" fill="none" stroke="${design.c}" stroke-width=".1" stroke-dasharray=".34 .22" stroke-linejoin="round"/>` + layout.flow.slice(1).map(([x, z], i) => { const [a, b] = pt(...layout.flow[i]), [c, d] = pt(x, z), w = Math.atan2(d - b, c - a) / rad; return `<path transform="translate(${f2((a + c) / 2)} ${f2((b + d) / 2)}) rotate(${f2(w)})" d="M.24 0L-.2 -.2L-.2 .2Z" fill="${design.c}"/>`; }).join('');
    layout.zones.forEach((q, i) => { const [X, Y] = pt(...q.lab), r = fs * .82; h += `<g data-zone="${i}" style="cursor:pointer"><circle cx="${f2(X)}" cy="${f2(Y)}" r="${f2(r)}" fill="${design.c}" stroke="#fff" stroke-width="${f2(fs * .12)}"/><text x="${f2(X)}" y="${f2(Y)}" text-anchor="middle" dominant-baseline="central" font-size="${f2(fs)}" font-weight="700" fill="#fff">${i + 1}</text><text x="${f2(X)}" y="${f2(Y + fs * 1.55)}" text-anchor="middle" dominant-baseline="middle" font-size="${f2(fs)}" font-weight="700" fill="#10232c" stroke="#fffdf8" stroke-width="${f2(fs * .34)}" stroke-linejoin="round" paint-order="stroke">${q.n}</text></g>`; });
  } else for (const r of P.rooms) h += label(r.lab[0], r.lab[1], [r.n, `about ${Math.round(area(r.poly))} m²`]);
  if (mpts.length) {
    const q = mpts.map(m => pt(m[0], m[1])); h += '<g stroke="#c2185b" stroke-width=".07" fill="#c2185b">' + q.map(m => `<circle cx="${m[0]}" cy="${m[1]}" r=".12"/>`).join('');
    if (q[1]) h += `<line x1="${q[0][0]}" y1="${q[0][1]}" x2="${q[1][0]}" y2="${q[1][1]}"/></g><text x="${(q[0][0] + q[1][0]) / 2}" y="${(q[0][1] + q[1][1]) / 2 - fs * .8}" text-anchor="middle" font-size="${fs * 1.3}" font-weight="700" fill="#c2185b" stroke="#fff" stroke-width="${fs * .4}" paint-order="stroke">${Math.hypot(mpts[1][0] - mpts[0][0], mpts[1][1] - mpts[0][1]).toFixed(2)} m</text>`; else h += '</g>';
  }
  return h;
}
function planView(reset) {
  const w = main.clientWidth, h = main.clientHeight; if (!w) return; const t = w > h * 1.05;
  if (t !== turn || !fitBox || reset) { turn = t; view = null; }
  fitBox = turn ? [-2.6, -4.4, 37, 27.2] : [-4, -2.2, 28, 34.6];
  if (!view) { const pad = w < 760 ? 0 : 0, W = fitBox[2] + pad, H2 = fitBox[3], s = Math.max(W / w, H2 / (h - 76)); view = { x: fitBox[0] - (w * s - W) / 2, y: fitBox[1] - ((h - 76) * s - H2) / 2, s }; }
  $('note').classList.toggle('right', turn && mode === 'plan');
  svg.setAttribute('viewBox', `${view.x} ${view.y} ${w * view.s} ${h * view.s}`);
  svg.innerHTML = drawPlan(makePt(turn), { fs: Math.max(.24, Math.min(.62, 13.5 * view.s)) });
}
const toPlace = (cx, cy) => { const r = svg.getBoundingClientRect(), x = view.x + (cx - r.left) * view.s, y = view.y + (cy - r.top) * view.s; return turn ? [X0 - y, x] : [x, y]; };
function zoom(k, cx = main.clientWidth / 2, cy = main.clientHeight / 2) { const s = Math.max(.006, Math.min(.09, view.s * k)); view.x += cx * (view.s - s); view.y += cy * (view.s - s); view.s = s; planView(); }
{
  const ptr = new Map(); let moved = 0, target = null;
  svg.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) { moved = 0; target = e.target; } svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => {
    const o = ptr.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], r = svg.getBoundingClientRect();
    if (ptr.size === 2) { const q = [...ptr.entries()].find(k => k[0] !== e.pointerId)[1], a = Math.hypot(o[0] - q[0], o[1] - q[1]), b = Math.hypot(n[0] - q[0], n[1] - q[1]); moved = 99; zoom(a / b, (n[0] + q[0]) / 2 - r.left, (n[1] + q[1]) / 2 - r.top); }
    else { moved += Math.hypot(n[0] - o[0], n[1] - o[1]); if (moved > 5) { view.x -= (n[0] - o[0]) * view.s; view.y -= (n[1] - o[1]) * view.s; planView(); } }
    ptr.set(e.pointerId, n);
  });
  const up = e => {
    if (!ptr.delete(e.pointerId) || moved > 5 || e.type !== 'pointerup') return;
    if (measuring) { if (mpts.length > 1) mpts = []; mpts.push(toPlace(e.clientX, e.clientY)); return planView(); }
    const p = target.closest('[data-photo]'), r = target.closest('[data-room]');
    const q = target.closest('[data-zone]');
    if (q) visit(layout.zones[q.dataset.zone]); else if (p) { go('real'); showPhoto(+p.dataset.photo); } else if (r) visit(P.rooms.find(q => q.id === r.dataset.room));
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(e.deltaY * .0012), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
}

// ---------- mini map ----------
const mini = $('mini');
function drawMini() { mini.innerHTML = `<svg viewBox="-3 -1 24 32.2" aria-label="Map, click to jump">${drawPlan(makePt(false), { mini: 1 })}<polyline id="trail" ${page === 'events' ? 'visibility="hidden"' : ''} fill="none" stroke="#5c2a87" stroke-width=".22" stroke-dasharray=".5 .4" points="${route.map(r => f2(r.x) + ',' + f2(r.z)).join(' ')}"/><g id="dot"><path d="M0 0L-2 -3.6A4.1 4.1 0 0 1 2 -3.6Z" fill="#5c2a87" opacity=".4"/><circle r=".75" fill="#5c2a87" stroke="#fff" stroke-width=".25"/></g></svg>`; }
const setDot = p => $('dot').setAttribute('transform', `translate(${f2(p.x)} ${f2(p.z)}) rotate(${f2(p.h)})`);
mini.addEventListener('click', e => {
  const s = mini.querySelector('svg'), r = s.getBoundingClientRect(), x = -3 + (e.clientX - r.left) / r.width * 24, z = -1 + (e.clientY - r.top) / r.height * 32.2;
  if (mode === 'walk') { stopTour(); path = null; Object.assign(you, nearest(x, z)); dirty = true; }
  else { let b = 0, d = 1e9; route.forEach((q, i) => { const k = Math.hypot(q.x - x, q.z - z); if (k < d) { d = k; b = i; } }); showFrame(b); }
});
const inside = (x, z) => [P.floorMain, P.floorFn, P.doorway].some(p => p.reduce((c, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0] ? !c : c; }, false));
function nearest(x, z) { const p = { x, z }; world.collide(p, cleared); if (inside(p.x, p.z)) return p; const q = route.reduce((m, r) => Math.hypot(r.x - x, r.z - z) < Math.hypot(m.x - x, m.z - z) ? r : m); return { x: q.x, z: q.z }; }

// ---------- finding a way round walls and furniture ----------
const CELL = .12, GX = 180, GZ = 252, gx = i => -2.1 + (i % GX + .5) * CELL, gz = i => -.1 + ((i / GX | 0) + .5) * CELL;
const cellAt = (x, z) => { const a = Math.floor((x + 2.1) / CELL), b = Math.floor((z + .1) / CELL); return a < 0 || b < 0 || a >= GX || b >= GZ ? -1 : b * GX + a; };
function freeFloor(R) {                                // 1 where a person of radius R can stand
  const g = new Uint8Array(GX * GZ); for (let i = 0; i < g.length; i++) g[i] = inside(gx(i), gz(i)) ? 1 : 0;
  for (const o of world.solids(cleared)) {
    const c = Math.cos(o.r), s = Math.sin(o.r), hx = o.w / 2 + R, hz = o.d / 2 + R, q = Math.hypot(hx, hz), b0 = Math.max(0, Math.floor((o.z - q + .1) / CELL)), b1 = Math.min(GZ - 1, Math.floor((o.z + q + .1) / CELL)), a0 = Math.max(0, Math.floor((o.x - q + 2.1) / CELL)), a1 = Math.min(GX - 1, Math.floor((o.x + q + 2.1) / CELL));
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const i = b * GX + a, dx = gx(i) - o.x, dz = gz(i) - o.z; if (g[i] && Math.abs(dx * c - dz * s) < hx && Math.abs(dx * s + dz * c) < hz) g[i] = 0; }
  }
  return g;
}
function flood(g, x, z) {                              // every cell reachable from x,z, each with the cell it was reached from
  let s = -1, m = 1e9; for (let i = 0; i < g.length; i++) if (g[i]) { const d = (gx(i) - x) ** 2 + (gz(i) - z) ** 2; if (d < m) { m = d; s = i; } }
  const from = new Int32Array(g.length).fill(-1), list = [s]; if (s < 0) return { from, list: [] }; from[s] = s;
  for (let k = 0; k < list.length; k++) { const c = list[k], a = c % GX; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = c + dx + dz * GX; if (a + dx < 0 || a + dx >= GX || n < 0 || n >= g.length || !g[n] || from[n] >= 0 || (dx && dz && !(g[c + dx] && g[c + dz * GX]))) continue; from[n] = c; list.push(n); } }
  return { from, list };
}
let nav = {};
function wayTo(x, z) {
  if (nav.layout !== layout || nav.cleared !== cleared) nav = { layout, cleared, g: freeFloor(.25) };
  const { from, list } = flood(nav.g, you.x, you.z); if (!list.length) return null;
  let best = list[0], m = 1e9; for (const i of list) { const d = (gx(i) - x) ** 2 + (gz(i) - z) ** 2; if (d < m) { m = d; best = i; } }
  const p = [best]; while (from[p[p.length - 1]] !== p[p.length - 1]) p.push(from[p[p.length - 1]]); p.reverse();
  const sees = (a, b) => { const x0 = gx(a), z0 = gz(a), dx = gx(b) - x0, dz = gz(b) - z0, n = Math.ceil(Math.hypot(dx, dz) / .05); for (let i = 1; i < n; i++) if (!nav.g[cellAt(x0 + dx * i / n, z0 + dz * i / n)]) return false; return true; };
  const out = []; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !sees(p[i], p[j])) j--; out.push({ x: gx(p[j]), z: gz(p[j]) }); i = j; }
  if (!out.length) return null; out.turn = out.length > 1; return out;
}

// ---------- walking ----------
function visit(s) {                                    // a room or a zone
  if (mode === 'model') { orbit.target.set(s.lab[0], 0, s.lab[1]); cam.position.set(s.lab[0] + 6, 9, s.lab[1] + 8); orbit.update(); dirty = true; return; }
  stopTour(); path = null; Object.assign(you, { x: s.at[0], z: s.at[1], h: s.look, p: -8 }); if (mode !== 'walk') { evMode = 'walk'; go(page === 'events' ? design.id : 'walk'); } dirty = true;
}
function stopTour() { if (tour === null) return; tour = path = null; $('tour').textContent = 'Play guided walk'; $('tour').setAttribute('aria-pressed', false); }
$('tour').onclick = () => {
  if (tour !== null) return stopTour(); path = null; tour = 0; $('tour').textContent = 'Stop walk'; $('tour').setAttribute('aria-pressed', true);
  if (page === 'events') { Object.assign(you, nearest(...(design.scope ? [8.4, 16.2] : [18.9, 1.1])), { h: design.scope ? 180 : 260, p: -8 }); tour = { i: -1, wait: 0 }; }
};
const ray = window.THREE && new THREE.Raycaster();
{
  let down = null;
  canvas.addEventListener('pointerdown', e => { if (mode === 'walk') { down = { x: e.clientX, y: e.clientY, m: 0 }; canvas.setPointerCapture(e.pointerId); stopTour(); } });
  canvas.addEventListener('pointermove', e => { if (!down || mode !== 'walk') return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down.m += Math.abs(dx) + Math.abs(dy); down.x = e.clientX; down.y = e.clientY; if (down.m > 6) { if (path) path.turn = false; you.h -= dx * .22; you.p = Math.max(-70, Math.min(70, you.p + dy * .18)); dirty = true; } });
  canvas.addEventListener('pointerup', e => {
    if (!down || mode !== 'walk') return; const tap = down.m <= 6; down = null; if (!tap) return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    // the first solid thing under the pointer; glass is looked through
    const hit = ray.intersectObjects(['shell', 'fixed', 'loose'].flatMap(n => world.layers[n].visible ? world.layers[n].children.filter(m => m.name && !/glass|shadow/.test(m.name)) : []), false)[0];
    if (hit) path = wayTo(hit.point.x, hit.point.z); dirty = true;
  });
  canvas.addEventListener('pointercancel', () => down = null);
}
const KEY = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', d: 'r', arrowleft: 'tl', arrowright: 'tr', q: 'tl', e: 'tr' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return; const k = KEY[e.key.toLowerCase()];
  if (mode === 'walk' && k) { keys[k] = 1; path = null; stopTour(); e.preventDefault(); }
  if (mode === 'real' && (k === 'tl' || k === 'tr' || k === 'f' || k === 'b')) { step(k === 'tr' || k === 'f' ? 1 : -1); e.preventDefault(); }
});
addEventListener('keyup', e => { delete keys[KEY[e.key.toLowerCase()]]; }); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });

const turnTo = (h, by) => { const d = wrap(h - you.h); you.h += Math.max(-by, Math.min(by, d)); return Math.abs(d) <= by; };
function walkTick(dt) {
  if (typeof tour === 'number') { tour += dt * 1.5; if (tour >= NF - 1) { stopTour(); return; } const s = smooth(tour); you.x = s.x; you.z = s.z; you.h = s.h; you.p = -6; dirty = true; return; }
  if (tour && !path) {                                 // guided walk through a design: stand, look, then on to the next zone
    dirty = true; const s = layout.zones[tour.i];
    if (s && !turnTo(s.look, 120 * dt)) return; if ((tour.wait -= dt) > 0) return;
    if (++tour.i >= layout.zones.length) return stopTour(); tour.wait = 1.8; path = wayTo(...layout.zones[tour.i].at); if (path) path.turn = true;
  }
  const turnBy = (keys.tr || 0) - (keys.tl || 0), f = (keys.f || 0) - (keys.b || 0), r = (keys.r || 0) - (keys.l || 0), speed = tour ? 1.7 : 2.4;
  if (turnBy) { you.h += turnBy * 95 * dt; dirty = true; }
  let dx = 0, dz = 0; const s = Math.sin(you.h * rad), c = Math.cos(you.h * rad);
  if (f || r) { const n = Math.hypot(f, r); dx = (s * f + c * r) / n; dz = (-c * f + s * r) / n; }
  else if (path) {
    let gx = path[0].x - you.x, gz = path[0].z - you.z, L = Math.hypot(gx, gz);
    if (L < .08) { path.shift(); if (!path.length) path = null; dirty = true; }
    else { const k = path.length > 1 ? 1 : Math.min(1, L * 3 + .15); dx = gx / L * k; dz = gz / L * k; if (path.turn && L > .25) turnTo(Math.atan2(gx, -gz) / rad, 150 * dt); }
  }
  if (dx || dz) {
    const ox = you.x, oz = you.z, n = Math.max(1, Math.ceil(dt * speed / .06));
    for (let i = 0; i < n; i++) { const q = { x: you.x + dx * speed * dt / n, z: you.z + dz * speed * dt / n }; world.collide(q, cleared); if (inside(q.x, q.z)) { you.x = q.x; you.z = q.z; } }
    if (path && Math.hypot(you.x - ox, you.z - oz) < .1 * dt) path = null; dirty = true;
  }
}

// ---------- the real place ----------
let cur = { f: 0 }, wipe = .5, playing = null; const img = $('img'), cache = new Map();
const pre = s => { if (!cache.has(s)) { const i = new Image(); i.src = s; cache.set(s, i); if (cache.size > 6) cache.delete(cache.keys().next().value); } };
function pose() { if (cur.p !== undefined) { const [, x, z, h, p] = P.photos[cur.p]; return { x, z, h, p, fov: 88, ar: 4 / 3 }; } return { ...route[cur.f], p: -7, fov: 98, ar: 9 / 16 }; }
function layoutShot() {
  const w = main.clientWidth, foot = $('t-real').offsetHeight + 28, h = Math.max(120, main.clientHeight - foot - 12), ar = pose().ar, W = Math.min(w, h * ar), H = W / ar, st = `left:${(w - W) / 2}px;top:${12 + (h - H) / 2}px;width:${W}px;height:${H}px;`;
  $('shot').style.cssText = st + (cleared ? `clip-path:inset(0 ${100 - wipe * 100}% 0 0)` : ''); $('frame').style.cssText = 'position:absolute;' + st; $('frame').hidden = !cleared; $('wipe').style.left = wipe * 100 + '%';
  shotRect = [(w - W) / 2, 12 + (h - H) / 2, W, H]; dirty = true;
}
let shotRect = null;
function showFrame(i) { i = Math.max(0, Math.min(NF - 1, i)); cur = { f: i }; img.hidden = true; const sp = $('still'); sp.hidden = false; sp.style.backgroundImage = `url(${frameSrc(i)})`; sp.style.backgroundPosition = `${(i & 3) / 3 * 100}% ${(i >> 2 & 1) * 100}%`; for (let k = 0; k < 16; k += 5) if (i + k < NF) pre(frameSrc(i + k)); $('scrub').value = i; $('cap').textContent = `Step ${i + 1} of ${NF}`; after(); }
function showPhoto(i) { stopPlay(); cur = { p: i }; img.hidden = false; $('still').hidden = true; img.src = `photos/${P.photos[i][0]}.jpg`; img.alt = P.photos[i][5]; $('cap').textContent = P.photos[i][5]; after(); }
function after() { document.querySelectorAll('#strip button').forEach((b, i) => { const on = i === cur.p; b.setAttribute('aria-pressed', on); if (on) { const s = $('strip'); s.scrollLeft = b.offsetLeft - s.clientWidth / 2 + 50; } }); setDot(pose()); layoutShot(); }
const step = d => { stopPlay(); if (cur.p !== undefined) showPhoto((cur.p + d + P.photos.length) % P.photos.length); else showFrame(cur.f + d); };
function stopPlay() { clearInterval(playing); playing = null; $('play').textContent = 'Play walk'; $('play').setAttribute('aria-pressed', false); }
$('play').onclick = () => { if (playing) return stopPlay(); if (cur.p !== undefined || cur.f >= NF - 1) showFrame(cur.p !== undefined ? +$('scrub').value : 0); $('play').textContent = 'Pause'; $('play').setAttribute('aria-pressed', true); playing = setInterval(() => { if (cur.f >= NF - 1) return stopPlay(); const n = cache.get(frameSrc(cur.f + 1)); if (!n || n.complete) showFrame(cur.f + 1); }, 420); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1); $('scrub').oninput = e => { stopPlay(); showFrame(+e.target.value); };
$('strip').innerHTML = P.photos.map(([n, , , , , c], i) => `<button data-i="${i}" aria-label="${c.replace(/"/g, '')}" title="${c}"><img loading="lazy" src="${P.thumbs || 'photos'}/${n}.jpg" alt=""></button>`).join('');
$('strip').onclick = e => { const b = e.target.closest('button'); if (b) showPhoto(+b.dataset.i); };
{
  const w = $('wipe'); let on = false; const set = v => { wipe = Math.max(.02, Math.min(.98, v)); layoutShot(); };
  w.onpointerdown = e => { on = true; w.setPointerCapture(e.pointerId); }; w.onpointermove = e => { if (on) { const r = $('frame').getBoundingClientRect(); set((e.clientX - r.left) / r.width); } }; w.onpointerup = w.onpointercancel = () => on = false;
  w.onkeydown = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { set(wipe + (e.key === 'ArrowLeft' ? -.05 : .05)); e.preventDefault(); e.stopPropagation(); } };
}

// ---------- the event designs page ----------
const plural = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;
function brief() {
  const s = layout.stats || { seats: 0, lounge: 0, pots: 0, length: 0, chairs: {} }, from = layout.scope || 0, here = P.asis.chairList || [], li = a => a.map(t => `<li>${t}</li>`).join('');
  document.documentElement.style.setProperty('--c', design.c);
  $('bn').textContent = design.name; $('bi').textContent = design.intro;
  $('phases').hidden = !design.phases; $('phases').innerHTML = (design.phases || []).map((p, i) => `<button data-p="${i}" aria-pressed="${i === phase}">${p.name}</button>`).join('');
  $('bf').innerHTML = [[s.seats, layout.phase === 'Ceremony' ? 'ceremony chairs' : s.pots ? 'seats' : 'dinner seats'], [s.pots, 'hotpots'], [s.lounge, 'lounge seats']].filter(q => q[0]).map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
  $('bz').innerHTML = layout.zones.map((z, i) => `<li><button data-z="${i}"><i>${i + 1}</i><span><b>${z.n}</b>${z.t}</span></button></li>`).join('');
  if (P.onDesign) P.onDesign(design, layout); if (!$('bo')) return;      // the lists below are for whoever sets the room up
  const own = [['w', 'White chairs'], ['k', 'Black chairs']].map(([k, n]) => { const need = s.chairs[k] || 0, have = here.filter(c => c[3] === k && c[1] >= from).length; return need && `${n}: ${need > have ? `${need} needed, ${have} here, so hire ${need - have}` : `${need} of the ${have} here`}`; }).filter(Boolean);
  const len = t => Math.max(t[2], t[3]), have = P.asis.tables.filter(t => t[1] >= from).reduce((a, t) => a + len(t), 0) + (from ? 0 : P.asis.rounds.reduce((a, r) => a + r[2], 0));
  own.push(`Tables: ${s.length.toFixed(0)} m of table length, ${have.toFixed(0)} m here`);
  const n = {}; for (const [k] of layout.items) if (P.kinds[k].n) n[k] = (n[k] || 0) + 1;
  const bring = Object.keys(n).map(k => plural(n[k], P.kinds[k].n)); if (s.pots) bring.unshift(`${s.pots} induction cookers with split pots`); if (layout.tables.some(t => t[8] === 'wedding')) bring.unshift('Linen, flowers and candles for the dinner tables');
  $('bo').innerHTML = li(own); $('bb').innerHTML = li(bring); $('bc').innerHTML = li(design.check.map(t => t.replace('{pots}', s.pots).replace('{kw}', s.pots * 2)));
}
$('bz').onclick = e => { const b = e.target.closest('button'); if (b) visit(layout.zones[b.dataset.z]); };
$('phases').onclick = e => { const b = e.target.closest('button'); if (b) { phase = +b.dataset.p; go(design.id); } };
$('designs').innerHTML = P.designs.map(d => `<button data-d="${d.id}">${d.tab}</button>`).join('');
$('designs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.d); };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) { evMode = b.dataset.v; go(design.id); } };

// ---------- switching ----------
const NOTE = {
  plan: T.plan || ['The whole floor', 'Sizes come from the evacuation diagram on the wall, checked against the photos. Treat them as a guide and measure on site before ordering anything.'],
  model: T.model || ["Marko's Restaurant", 'Drag to turn, scroll or pinch to zoom, right-drag to slide.'],
};
function notes() {
  const n = page === 'place' && NOTE[mode]; $('note').classList.remove('right'); $('note').hidden = !n; if (!n) return; $('nt').textContent = n[0]; $('np').textContent = n[1];
  $('figs').innerHTML = `<div><b>${total} m²</b><span>floor, approx.</span></div><div><b>${cleared || !layout.stats ? 0 : layout.stats.seats}</b><span>${T.seats || 'loose seats shown'}</span></div>`;
}
function go(m) {                                       // a view of the place, 'events', or the id of a design
  if (m === 'events') m = (design || P.designs[0]).id;
  const d = P.designs.find(q => q.id === m), was = page + (design && design.id), tab = d ? 'events' : ['plan', 'model', 'walk', 'real'].includes(m) ? m : 'model';
  if (d) { if (d !== design) phase = 0; design = d; } page = d ? 'events' : 'place'; mode = d ? evMode : tab; const moved = was !== page + (design && design.id); if (moved) { fresh = true; view = null; }
  const next = d ? d.layouts[phase] : P.asis; if (next !== layout || moved) { stopTour(); path = null; } layout = next; cleared = !d && wantClear;
  if (world) world.setLayout(layout);
  if (mode !== 'real') stopPlay(); if (mode !== 'walk') stopTour();
  const hash = d ? d.id : tab; if (location.hash !== '#' + hash) history.replaceState(null, '', '#' + hash);
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.mode === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('evbar').hidden = $('brief').hidden = !d; $('furn').hidden = !!d; document.querySelectorAll('[data-rooms]').forEach(q => q.hidden = !!d); $('plancard').hidden = !!d;
  document.querySelectorAll('#designs button').forEach(b => b.setAttribute('aria-pressed', !!d && b.dataset.d === d.id)); document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === mode));
  svg.toggleAttribute('hidden', mode !== 'plan'); $('real').hidden = mode !== 'real'; $('tags').hidden = mode !== 'model'; mini.hidden = mode !== 'walk' && mode !== 'real';
  for (const t of ['plan', 'model', 'walk', 'real']) $('t-' + t).hidden = t !== mode;
  $('tags').innerHTML = spots().map((r, i) => `<span>${d ? `<i>${i + 1}</i>` : ''}${r.n}</span>`).join(''); $('tags').classList.toggle('ev', !!d);
  $('hint').hidden = mode !== 'walk'; $('hint').textContent = matchMedia('(pointer:coarse)').matches ? 'Tap where you want to go, even in the next room. Drag to look around.' : 'Click where you want to go, even in the next room. Drag to look, or use W A S D.';
  if (d) { brief(); if (moved) { Object.assign(you, { x: layout.zones[0].at[0], z: layout.zones[0].at[1], h: layout.zones[0].look, p: -8 }); $('brief').scrollTop = 0; } }
  sync();
}
function sync() {
  $('asis').setAttribute('aria-pressed', !cleared); $('clear').setAttribute('aria-pressed', cleared);
  if (world) {
    orbit.enabled = mode === 'model'; world.setMode(mode === 'model' ? 'model' : 'walk', cleared || mode === 'real'); gl.clippingPlanes = mode === 'model' ? [clip] : []; gl.shadowMap.needsUpdate = mode === 'model'; size();
    if (mode === 'model') { cam.fov = 45; if (fresh || !sync.pos) { fresh = false; homeView(); sync.pos = cam.position.clone(); } else cam.position.copy(sync.pos), orbit.update(); cam.updateProjectionMatrix(); }
    if (mode === 'walk') Object.assign(you, nearest(you.x, you.z));
  }
  notes(); drawMini(); size(); if (mode === 'plan') planView(); if (mode === 'real') { cur.p !== undefined ? showPhoto(cur.p) : showFrame(cur.f); }
}
$('asis').onclick = () => { wantClear = false; go(mode); }; $('clear').onclick = () => { wantClear = true; go(mode); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.mode); };
document.querySelectorAll('[data-rooms]').forEach(d => { d.innerHTML = P.rooms.map(r => `<button data-r="${r.id}">${r.s}</button>`).join(''); d.onclick = e => { const b = e.target.closest('button'); if (b) visit(P.rooms.find(r => r.id === b.dataset.r)); }; });
$('zin').onclick = () => zoom(.75); $('zout').onclick = () => zoom(1.33); $('fit').onclick = () => planView(true);
const tog = (id, fn) => $(id).onclick = () => { const v = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', v); fn(v); planView(); };
tog('ruler', v => { measuring = v; mpts = []; svg.classList.toggle('measure', v); }); tog('dims', v => showDims = v); tog('pins', v => showPins = v);
$('cut').oninput = e => { clip.constant = +e.target.value; dirty = true; gl.shadowMap.needsUpdate = true; }; $('top').onclick = () => homeView(true); $('reset').onclick = () => homeView();
addEventListener('hashchange', () => { const m = location.hash.slice(1); if (m && m !== (page === 'events' ? design.id : mode)) go(m); });

function size() { if (!gl) return; const w = main.clientWidth, h = main.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); dirty = true; }
const ro = new ResizeObserver(() => { size(); if (mode === 'plan') planView(); if (mode === 'real') layoutShot(); }); ro.observe(main);

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.06, (now - last) / 1000); last = now; if (!gl || mode === 'plan') return;
  if (mode === 'walk') walkTick(dt); if (!dirty) return; dirty = false;
  const w = main.clientWidth, h = main.clientHeight; gl.setScissorTest(false); gl.setViewport(0, 0, w, h);
  { const p = mode === 'real' ? pose() : you; world.mirrors.forEach(m => m.visible = mode !== 'model' && p.z < 7 && p.x > 8.6); }
  if (mode === 'model') {
    cam.aspect = w / h; cam.updateProjectionMatrix(); sync.pos = cam.position.clone(); gl.render(world.scene, cam);
    const v = new THREE.Vector3(), S = spots(); document.querySelectorAll('#tags span').forEach((s, i) => { const r = S[i]; v.set(r.lab[0], .9, r.lab[1]).project(cam); s.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px) translate(-50%,-50%)`; s.style.visibility = v.z < 1 && (w > 620 || page === 'events') ? '' : 'hidden'; });
  } else if (mode === 'walk') {
    cam.aspect = w / h; eye(you.x, 1.6, you.z, you.h, you.p, w < h ? 78 : 66); gl.render(world.scene, cam); setDot(you);
  } else {
    gl.setClearColor(0x17323f); gl.clear(); if (!cleared || !shotRect) return;
    const q = pose(), [x, y, W, H] = shotRect; gl.setViewport(x, h - y - H, W, H); gl.setScissor(x, h - y - H, W, H); gl.setScissorTest(true); cam.aspect = W / H; eye(q.x, 1.6, q.z, q.h, q.p, q.fov); gl.render(world.scene, cam); gl.setScissorTest(false);
  }
}
if (!gl) { $('load').textContent = 'This browser could not start 3D. The 2D plan and the real photos still work.'; setTimeout(() => $('load').hidden = true, 2500); }
else $('load').hidden = true;
go(location.hash.slice(1) || (gl ? 'model' : 'plan')); requestAnimationFrame(frame);
window.MARKO = { route, you, world, wayTo, freeFloor, flood, gx, gz, cellAt, go, set: o => { Object.assign(you, o); dirty = true; }, get layout() { return layout; }, get path() { return path; } };
}
