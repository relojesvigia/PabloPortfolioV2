/* eslint-disable */
// @ts-nocheck
/* ============================================================
   ChairMorph — parametric wireframe of the Furniture Family
   lounge chair, morphing through the design iterations.
   Pure canvas 2D, no dependencies. Units: metres.
   Edit KEYFRAMES to change the stages, OPTIONS for timing,
   camera range and colours. Types: chairMorph.d.ts
   ============================================================ */


/* ---------- 1. PROPORTIONS ---------------------------------
   Every keyframe is a full set of dimensions. The animation
   morphs from one to the next. Add / remove / edit freely.
     w      clear width between the two side frames
     d      overall depth          armH   top of the armrest
     seatH  top of seat cushion    backH  back-cushion height
     tilt   back-cushion lean (deg)
     tx     side-frame thickness (sideways)
     armT   armrest thickness      legF/legB  front / rear leg width
     r      corner radius of the arm bend
------------------------------------------------------------ */
// BASE = real VIGIA chair, from the technical drawing (VIGIA3.pdf, cm → m)
// final dimensions from the technical drawing (metres): 64 W · 70 D · 61.2 H, arms 40, seat 35, 8° seat, 110° back
const BASE = { w:.48, d:.64, armH:.40, seatH:.35, backH:.312, tilt:10,
               tx:.08, armT:.06, legF:.08, legB:.07, r:.05, seatT:.08, slabH:.05,
               legA:0, seatA:0 };   // legA = leg splay°, seatA = seat slope°

const KEYFRAMES = [
  // T = taller first model: legs +8 cm (armH / seatH), back cushion +36 % (backH)
  { name:'01 · First model',       armH:.48, seatH:.43, backH:.42 },
  { name:'02 · Legs splayed 5°',   armH:.48, seatH:.43, backH:.42, legA:5 },
  { name:'03 · Shorter back',      armH:.48, seatH:.43, legA:5 },
  { name:'04 · Body lowered',      armH:.48, legA:5 },          // seat drops, armrests stay
  { name:'05 · Armrests lowered',  legA:5 },
  { name:'06 · Back reclined',     legA:5, tilt:20 },
  { name:'07 · Seat sloped 8°',    legA:5, tilt:12, seatA:8 },   // back stays at 110° to the arms
].map(k => Object.assign({}, BASE, k));

/* ---------- 2. OPTIONS ------------------------------------ */
const OPTIONS = {
  period: 2000,        // ms between proportion changes
  morph: 0.7,          // share of each period spent morphing (rest = hold)
  motion: 'sway',      // 'sway' | 'none'
  yaw: 0.92, pitch: 0.42,
  yawMin: 15, yawMax: 85,   // degrees from the front; never looks straight at the front
  grid: true, hud: true, button: true,
  hiddenAlpha: 0.13,   // 0 = hide back lines completely, 1 = full x-ray
  colors: {            // line colours – wood / leather / concrete / grid
    wood:'#e3ad6c', leather:'#d97c46', concrete:'#8fa6b2', steel:'#b3b9d6', grid:'#ffffff',
    ink:'#d9d2c6', dim:'#7d776e'
  }
};

/* ---------- 3. GEOMETRY ----------------------------------- */
const WOOD = 0, LEATHER = 1, CONCRETE = 2, STEEL = 3;
const BOX_E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const box = (x0,x1,y0,y1,z0,z1) =>
  [[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];

function pushBox(out, v, c) { for (const [a,b] of BOX_E) out.push([v[a], v[b], c]); }

// side frame: front leg + arm + rear leg as one arch, in the (z,y) plane
function framePoly(p, sp) {
  const zf = p.d/2, zb = -p.d/2, H = p.armH, r = p.r, n = 5, pts = [];
  pts.push([zf+sp, 0, 1]);
  for (let i = 0; i <= n; i++) { const a = i/n*Math.PI/2;
    pts.push([zf-r+r*Math.cos(a), H-r+r*Math.sin(a), i===0||i===n]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI/2 + i/n*Math.PI/2;
    pts.push([zb+r+r*Math.cos(a), H-r+r*Math.sin(a), i===0||i===n]); }
  pts.push([zb-sp,0,1],[zb+p.legB-sp,0,1],[zb+p.legB,H-p.armT,1],[zf-p.legF,H-p.armT,1],[zf-p.legF+sp,0,1]);
  return pts;
}
function pushExtrude(out, pts, xa, xb, c) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const A = pts[i], B = pts[(i+1)%n];
    out.push([[xa,A[1],A[0]],[xa,B[1],B[0]],c]);
    out.push([[xb,A[1],A[0]],[xb,B[1],B[0]],c]);
    if (A[2]) out.push([[xa,A[1],A[0]],[xb,A[1],A[0]],c]);
  }
}

function build(p) {
  const out = [], solids = [];
  const solid = (v, c) => { pushBox(out, v, c); solids.push(v); };
  const zf = p.d/2, zb = -p.d/2, hw = p.w/2;

  // --- leg splay: front legs lean forward, rear legs lean back (legA°)
  const Ht = p.armH - p.armT, ta = Math.tan(p.legA*Math.PI/180), sp = Ht*ta;
  const legShift = y => sp*(1 - y/Ht);                       // how far a leg has moved at height y
  const shF = v => [v[0], v[1], v[2] + legShift(v[1])];
  const shB = v => [v[0], v[1], v[2] - legShift(v[1])];

  // --- seat slope: seat group pivots on its front edge, back drops (seatA°)
  const sA = p.seatA*Math.PI/180, cs = Math.cos(sA), sn = Math.sin(sA);
  const pz = zf - p.legF, py = p.seatH;
  const R = v => { const dz = v[2]-pz, dy = v[1]-py; return [v[0], py + dy*cs + dz*sn, pz + dz*cs - dy*sn]; };
  const edgeR = (A, B, c) => out.push([R(A), R(B), c]);
  const solidR = (v, c) => solid(v.map(R), c);

  // two side frames (wood)
  const poly = framePoly(p, sp);
  pushExtrude(out, poly, -hw-p.tx, -hw, WOOD);
  pushExtrude(out,  poly,  hw,  hw+p.tx, WOOD);
  for (const [xa, xb] of [[-hw-p.tx, -hw], [hw, hw+p.tx]]) {   // frame as solids (for hiding)
    solids.push(box(xa, xb, 0, p.armH - p.r, zf - p.legF, zf).map(shF));
    solids.push(box(xa, xb, 0, p.armH - p.r, zb, zb + p.legB).map(shB));
    solids.push(box(xa, xb, p.armH - p.armT, p.armH, zb + p.r, zf - p.r));
  }

  const slabY0 = p.seatH - p.seatT - p.slabH;
  const ph = .11, ct = .03;                                   // cross-plank height / thickness
  // a cross plank (x axis) running the full width of the chair, bolted face-to-face against the legs;
  // its height follows the seat and its angle follows the legs
  function crossPlank(yc, zc, h, t, sign) {
    const y = R([0, yc, zc])[1], z = zc + sign*legShift(y);
    const v = box(-hw-p.tx-.012, hw+p.tx+.012, y-h/2, y+h/2, z-t/2, z+t/2)
      .map(q => [q[0], q[1], q[2] + sign*ta*(y - q[1])]);
    solid(v, WOOD);
    return [y, z];
  }
  const pyc = slabY0 - .065;
  const F = crossPlank(pyc, zf - p.legF - ct/2, ph, ct,  1);          // full width, against the front legs' inner face
  const B = crossPlank(pyc, zb + p.legB + ct/2, ph, ct, -1);          // full width, against the rear legs' inner face
  crossPlank(slabY0 + .015, zb - .0175, .105, .035, -1);               // full width, against the rear legs' outer face

  // middle plank on edge, front plank → back plank, 1 cm shorter than them
  { const hm = .05, z0 = B[1] + ct/2, z1 = F[1] - ct/2, y0 = B[0], y1 = F[0];
    solid([[-.015,y0-hm/2,z0],[.015,y0-hm/2,z0],[.015,y1-hm/2,z1],[-.015,y1-hm/2,z1],
           [-.015,y0+hm/2,z0],[.015,y0+hm/2,z0],[.015,y1+hm/2,z1],[-.015,y1+hm/2,z1]], WOOD); }

  // concrete slab with softly curved front edge (moves with the seat)
  const sz0 = zb+p.legB, sz1 = zf-p.legF, bulge = .025, S = 8, plan = [];
  plan.push([-hw, sz0], [hw, sz0]);
  for (let i = 0; i <= S; i++) { const u = 1 - i/S*2; plan.push([hw*u, sz1 + bulge*(1-u*u)]); }
  const y0 = slabY0, y1 = slabY0 + p.slabH, m = plan.length;
  solids.push(box(-hw, hw, y0, y1, sz0, sz1).map(R));
  for (let i = 0; i < m; i++) {
    const A = plan[i], Bq = plan[(i+1)%m];
    edgeR([A[0],y0,A[1]],[Bq[0],y0,Bq[1]],CONCRETE);
    edgeR([A[0],y1,A[1]],[Bq[0],y1,Bq[1]],CONCRETE);
    if (i <= 2 || i === m-1) edgeR([A[0],y0,A[1]],[A[0],y1,A[1]],CONCRETE);
  }

  // seat cushion (leather)
  const sy0 = y1, sy1 = p.seatH, cz0 = zb+p.legB+.01, cz1 = zf-p.legF+.005, cw = hw-.004;
  solidR(box(-cw, cw, sy0, sy1, cz0, cz1), LEATHER);
  const ins = .018;
  const ti = [[-cw+ins,cz0+ins],[cw-ins,cz0+ins],[cw-ins,cz1-ins],[-cw+ins,cz1-ins]];
  for (let i = 0; i < 4; i++) { const A = ti[i], Bq = ti[(i+1)%4]; edgeR([A[0],sy1,A[1]],[Bq[0],sy1,Bq[1]],LEATHER); }

  // backrest – sits on the back of the seat, leans back tilt° (plus the seat slope)
  const a = p.tilt*Math.PI/180, ca = Math.cos(a), sa = Math.sin(a);
  const bt = .10, bw = hw-.004;
  // pinned at the very back of the seat: its rear-bottom edge sits on the
  // seat's back edge, and it pivots there as the angle changes
  const z0 = zb + p.legB + .01;
  const T = v => { const dz = v[2] + bt/2, dy = v[1];
    return R([v[0], sy1 + dy*ca + dz*sa, z0 + dz*ca - dy*sa]); };
  const bv = box(-bw, bw, 0, p.backH, -bt/2, bt/2).map(T);
  solid(bv, LEATHER);
  const f = [[-bw+ins,ins],[bw-ins,ins],[bw-ins,p.backH-ins],[-bw+ins,p.backH-ins]].map(q => T([q[0], q[1], bt/2]));
  for (let i = 0; i < 4; i++) out.push([f[i], f[(i+1)%4], LEATHER]);

  // laser-cut carbon-steel plate hidden in the backrest's rear face (rounded top corners)
  { const pw = bw, py0 = 0, py1 = p.backH, rr = .04, pz = -bt/2 - .004, pts = [];
    pts.push([-pw, py0], [pw, py0]);
    for (let i = 0; i <= 4; i++) { const t = i/4*Math.PI/2; pts.push([pw - rr + rr*Math.cos(t), py1 - rr + rr*Math.sin(t)]); }
    for (let i = 0; i <= 4; i++) { const t = Math.PI/2 + i/4*Math.PI/2; pts.push([-pw + rr + rr*Math.cos(t), py1 - rr + rr*Math.sin(t)]); }
    for (let i = 0; i < pts.length; i++) { const A = pts[i], Bq = pts[(i+1)%pts.length];
      out.push([T([A[0], A[1], pz]), T([Bq[0], Bq[1], pz]), STEEL]); }
    // side tabs: the plate runs out to each armrest frame and is bent 90° forward,
    // so it bolts through the side into the armrests
    const ty0 = 0, ty1 = .1, xs = hw - .003, fl = .07;
    for (const sx of [-1, 1]) { const xp = sx*pw, xe = sx*xs, q = (x, y, z) => T([x, y, z]);
      out.push([q(xp, ty0, pz), q(xe, ty0, pz), STEEL], [q(xp, ty1, pz), q(xe, ty1, pz), STEEL],          // strip to the frame
               [q(xe, ty0, pz), q(xe, ty1, pz), STEEL],                                                   // bend line
               [q(xe, ty0, pz), q(xe, ty0, pz + fl), STEEL], [q(xe, ty1, pz), q(xe, ty1, pz + fl), STEEL],
               [q(xe, ty0, pz + fl), q(xe, ty1, pz + fl), STEEL]);                                       // flange
    }
  }

  const top = Math.max(p.armH, ...bv.map(v => v[1]));
  const back = Math.min(zb - sp, ...bv.map(v => v[2]));
  return { edges: out, solids, dims: { W: p.w + 2*p.tx, D: (zf + sp) - back, H: top } };
}

/* ---------- 3b. ROOM LAMP ---------------------------------
   Slip-cast ceramic bell body with glazed stripes, glass globe on top.
     bodyH  body height     rBase / rTop  radius at the foot / at the opening
     shoulder  height of the rounded shoulder     globeR  globe radius
     globeS    globe vertical stretch (1 = sphere)
------------------------------------------------------------ */
// final: base Ø10, body 13, globe Ø8 (≈20 tall overall)
const LAMP_BASE = { bodyH:.13, rBase:.05, rTop:.02, shoulder:.03, globeR:.04, globeS:1 };
const LAMP_KEYFRAMES = [
  { name:'01 · Cylinder', bodyH:.11, rBase:.05, rTop:.046, shoulder:.008, globeR:.05, globeS:1 },
  { name:'02 · Tall bell',           bodyH:.17, rBase:.056, rTop:.032, shoulder:.03, globeR:.046 },
  { name:'03 · Squat dome',          bodyH:.09, rBase:.07, rTop:.04, shoulder:.05, globeR:.064, globeS:1 },
  { name:'04 · Final' },
].map(k => Object.assign({}, LAMP_BASE, k));

// solid of revolution around y from a convex profile [[r,y],…] (bottom → top)
function lathe(out, solids, prof, n, ringCol, merCol, merEvery, ringRows) {
  const V = prof.map(([r, y]) => Array.from({ length:n }, (_, j) => {
    const a = j/n*Math.PI*2; return [r*Math.cos(a), y, r*Math.sin(a)]; }));
  const f = [], last = (prof.length-1)*n;
  for (let i = 0; i < prof.length-1; i++) for (let j = 0; j < n; j++) f.push([i*n+j, i*n+(j+1)%n, (i+1)*n+j]);
  f.push([0, 1, 2], [last, last+1, last+2]);
  solids.push({ v: V.flat(), f });
  for (const i of ringRows) for (let j = 0; j < n; j++) out.push([V[i][j], V[i][(j+1)%n], ringCol]);
  for (let j = 0; j < n; j += merEvery) for (let i = 0; i < prof.length-1; i++) out.push([V[i][j], V[i+1][j], merCol]);
}

function buildLamp(p) {
  const out = [], solids = [], n = 28;
  // body: gently tapering wall, then a quarter-ellipse shoulder up to the opening
  const rMid = p.rBase*.95, yS = p.bodyH - p.shoulder, body = [[p.rBase, 0], [rMid, yS]];
  for (let i = 1; i <= 5; i++) { const a = i/5*Math.PI/2;
    body.push([p.rTop + (rMid - p.rTop)*Math.cos(a), yS + p.shoulder*Math.sin(a)]); }
  lathe(out, solids, body, n, WOOD, LEATHER, 2, [0, 1, body.length-1]);
  // globe: sits in the opening, slightly egg-shaped
  const gy = p.bodyH + p.globeR*p.globeS*.82, glob = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI/2*.92 + i/10*Math.PI*.92;
    glob.push([p.globeR*Math.cos(a), gy + p.globeR*p.globeS*Math.sin(a)]); }
  lathe(out, solids, glob, n, CONCRETE, CONCRETE, 4, [1, 3, 5, 7, 9]);
  return { edges: out, solids, dims: { W: 2*p.rBase, D: 2*p.rBase, H: gy + p.globeR*p.globeS } };
}

/* ---------- 3c. LIBRARY CHAIR -----------------------------
   Reading bench: bowed outer sides, two end towers, a full-length
   shelf the cushion sits on, four cubbies below.
     L  length (top of the sides)   d  depth    H  tower height
     seatH  top of the shelf        towerW / towerTop  tower width at shelf / at top
     bow  outward bulge of the sides   inset  how far the foot pulls in
------------------------------------------------------------ */
// final: 100 long × 60 tall × 40 deep
const LIB_BASE = { L:.99, d:.40, H:.60, seatH:.30, towerW:.265, towerTop:.235, bow:.035, inset:.06, t:.032, capT:.045, cush:.06 };
const LIB_KEYFRAMES = [
  { name:'01 · Straight box',      t:.02, capT:.04, bow:0, inset:0, towerTop:.24, towerW:.24, seatH:.34, H:.54 },
  { name:'02 · Curved sides',      t:.02, capT:.04, towerTop:.24, towerW:.24, seatH:.34, H:.54 },
  { name:'03 · Slanted towers',    t:.02, capT:.04, seatH:.34, H:.54 },
  { name:'04 · Lower seat',        t:.02, capT:.04 },
  { name:'05 · Thicker panels' },
].map(k => Object.assign({}, LIB_BASE, k));

// hexahedron: x span [a0,b0] at y0 and [a1,b1] at y1
const hexa = (a0,b0,a1,b1,y0,y1,z0,z1) =>
  [[a0,y0,z0],[b0,y0,z0],[b0,y0,z1],[a0,y0,z1],[a1,y1,z0],[b1,y1,z0],[b1,y1,z1],[a1,y1,z1]];

function buildLibrary(p) {
  const out = [], solids = [];
  const solid = (v, c) => { pushBox(out, v, c); solids.push(v); };
  const z0 = -p.d/2, z1 = p.d/2, hl = p.L/2;
  // outer face of the right side at height y (left side mirrors it)
  const xo = y => hl - p.inset*(1 - y/p.H) + p.bow*Math.sin(Math.PI*y/p.H);
  const xi = y => xo(y) - p.t;

  // bowed side panels: drawn as a curve, hidden-line solids in 5 slices
  const S = 10;
  for (const s of [-1, 1]) {
    const o = [], i = [];
    for (let k = 0; k <= S; k++) { const y = k/S*p.H; o.push([s*xo(y), y]); i.push([s*xi(y), y]); }
    const ring = [...o, ...i.reverse()];
    for (const z of [z0, z1]) for (let k = 0; k < ring.length; k++) {
      const A = ring[k], B = ring[(k+1)%ring.length]; out.push([[A[0],A[1],z],[B[0],B[1],z],WOOD]); }
    for (const q of [o[0], o[S], i[0], i[S]]) out.push([[q[0],q[1],z0],[q[0],q[1],z1],WOOD]);
    for (let k = 0; k < 5; k++) { const ya = k/5*p.H, yb = (k+1)/5*p.H;
      const v = s > 0 ? hexa(xi(ya), xo(ya), xi(yb), xo(yb), ya, yb, z0, z1)
                      : hexa(-xo(ya), -xi(ya), -xo(yb), -xi(yb), ya, yb, z0, z1);
      solids.push(v); }
  }

  // bottom plank and seat shelf, side to side
  solid(box(-xi(0), xi(0), 0, p.t, z0, z1), WOOD);
  const ys = p.seatH;
  solid(box(-xi(ys), xi(ys), ys - p.t, ys, z0, z1), WOOD);

  // three dividers make four cubbies under the shelf
  const span = xi(ys/2);
  for (let k = 1; k <= 3; k++) { const x = -span + k/4*2*span;
    solid(box(x - p.t/2, x + p.t/2, p.t, ys - p.t, z0 + .004, z1 - .004), WOOD); }

  // towers: slanted inner wall + thick top cap, mirrored
  for (const s of [-1, 1]) {
    const wb = hl - p.towerW, wt = hl - p.towerTop, yt = p.H - p.capT;
    solid(s > 0 ? hexa(wb - p.t, wb, wt - p.t, wt, ys, yt, z0, z1)
                : hexa(-wb, -wb + p.t, -wt, -wt + p.t, ys, yt, z0, z1), WOOD);
    solid(s > 0 ? box(wt - p.t, xo(p.H), yt, p.H, z0, z1) : box(-xo(p.H), -wt + p.t, yt, p.H, z0, z1), WOOD);
  }

  // cushion between the towers
  const cx = hl - p.towerW - p.t - .006;
  solid(box(-cx, cx, ys, ys + p.cush, z0 + .015, z1 - .015), LEATHER);

  const W = 2*Math.max(xo(p.H), ...Array.from({ length:11 }, (_, k) => xo(k/10*p.H)));
  return { edges: out, solids, dims: { W, D: p.d, H: p.H } };
}

const MODELS = {
  chair:   { keyframes: KEYFRAMES,     build,               cy: .27, scale: 1,   label: 'Wireframe armchair changing its proportions' },
  lamp:    { keyframes: LAMP_KEYFRAMES, build: buildLamp,    cy: .14, scale: .24, label: 'Wireframe ceramic lamp changing its proportions' },
  library: { keyframes: LIB_KEYFRAMES,  build: buildLibrary, cy: .26, scale: .9, yawMin: 18, yawMax: 52, label: 'Wireframe reading bench changing its proportions' },
};

/* ---------- 4. HELPERS ------------------------------------ */
const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
function mix(A, B, t) { const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? A[k] + (B[k]-A[k])*t : A[k]; return o; }
const hex2rgb = h => { h = h.replace('#',''); if (h.length===3) h = h.split('').map(c=>c+c).join('');
  return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4),16)]; };

/* ---------- 5. MOUNT -------------------------------------- */
export function mount(host, userOpts) {
  const O = Object.assign({}, OPTIONS, userOpts || {});
  const M = MODELS[O.model] || MODELS.chair, FRAMES = M.keyframes;
  O.colors = Object.assign({}, OPTIONS.colors, (userOpts||{}).colors);
  const C = [hex2rgb(O.colors.wood), hex2rgb(O.colors.leather), hex2rgb(O.colors.concrete), hex2rgb(O.colors.steel)];
  const GRID = hex2rgb(O.colors.grid);
  host.innerHTML = '';
  const wrap = document.createElement('div'); wrap.className = 'cm-wrap';
  wrap.style.setProperty('--cm-ink', O.colors.ink); wrap.style.setProperty('--cm-dim', O.colors.dim);
  const cv = document.createElement('canvas'); cv.setAttribute('role','img');
  cv.setAttribute('aria-label', O.label || M.label);
  wrap.appendChild(cv); host.appendChild(wrap);
  const ctx = cv.getContext('2d');

  let hud, nameEl, idxEl, dots = [], btn;
  if (O.hud) {
    hud = document.createElement('div'); hud.className = 'cm-hud';
    hud.innerHTML = '<div class="cm-name"><small></small><span></span></div>';
    wrap.appendChild(hud);
    idxEl = hud.querySelector('small'); nameEl = hud.querySelector('.cm-name span');
    const dw = document.createElement('div'); dw.className = 'cm-dots';
    FRAMES.forEach((fr, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cm-dot';
      b.setAttribute('aria-label', 'Show stage ' + fr.name); b.title = fr.name;
      b.appendChild(document.createElement('i'));
      b.addEventListener('pointerdown', e => e.stopPropagation());
      b.addEventListener('click', e => { e.stopPropagation(); goTo(k); });
      dw.appendChild(b); dots.push(b);
    });
    wrap.appendChild(dw);
  }
  // always autoplay; with reduced motion only the camera stops swaying
  let paused = false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) O.motion = 'none';
  if (O.button) {
    btn = document.createElement('button'); btn.className = 'cm-btn'; btn.type = 'button';
    btn.textContent = 'Pause';
    btn.addEventListener('click', e => { e.stopPropagation(); paused ? play() : pause(); });
    btn.addEventListener('pointerdown', e => e.stopPropagation());
    wrap.appendChild(btn);
  }

  let W = 0, H = 0, dpr = 1;
  function resize() {
    const r = host.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = W*dpr; cv.height = H*dpr; draw();
  }
  const ro = new ResizeObserver(resize); ro.observe(host);

  // ---- time (only advances while playing & visible) ----
  let t = 0, last = performance.now(), visible = true, raf = 0, userYaw = 0, userPitch = 0, sway = 0;
  const N = FRAMES.length;

  function state() {
    const phase = (t / O.period);
    const idx = Math.floor(phase) % N, f = phase - Math.floor(phase);
    const hold = 1 - O.morph;
    const m = f < hold ? 0 : ease((f-hold)/O.morph);
    const from = FRAMES[idx], to = FRAMES[(idx+1)%N];
    return { p: mix(from, to, m), m, idx, from, to };
  }

  function draw() {
    const s = state(), g = M.build(s.p), k0 = M.scale;
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);

    let yaw = O.yaw + userYaw, pitch = Math.max(.08, Math.min(1.2, O.pitch + userPitch));
    // camera swings only between yawMin (near front 3/4) and yawMax (full side)
    const lo = (M.yawMin ?? O.yawMin)*Math.PI/180, hi = (M.yawMax ?? O.yawMax)*Math.PI/180;
    if (O.motion === 'sway') yaw = (lo+hi)/2 + (hi-lo)/2*Math.sin(sway*.35) + userYaw;
    yaw = Math.max(lo, Math.min(hi, yaw));

    const L = 3.4, R = .62;
    const F = Math.min(W*.46, H*.52) * L / R * .78 * (O.zoom || 1);
    const cx = W/2, cy = H*.5 - H*.03;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const V = v => {
      const x = v[0]/k0, y = (v[1]-M.cy)/k0, z = v[2]/k0;
      const x1 = x*cyw + z*syw, z1 = -x*syw + z*cyw;
      return [x1, y*cp - z1*sp, y*sp + z1*cp];
    };
    const Pv = q => { const k = F/(L - q[2]); return [cx + q[0]*k, cy - q[1]*k, q[2]]; };
    const P = v => Pv(V(v));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // ground grid
    if (O.grid) {
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        const u = i*.25*k0, e = k0;
        for (const [a,b] of [[[u,0,-e],[u,0,e]], [[-e,0,u],[e,0,u]]]) {
          const A = P(a), B = P(b), fade = 1 - Math.abs(i*.25)/1.1;
          ctx.strokeStyle = `rgba(${GRID[0]},${GRID[1]},${GRID[2]},${.07*fade})`;
          ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.stroke();
        }
      }
      // live footprint (dashed) – shows width × depth changing
      const fw = g.dims.W/2, fd = g.dims.D/2, fp = [[-fw,0,-fd],[fw,0,-fd],[fw,0,fd],[-fw,0,fd]].map(P);
      ctx.setLineDash([4,5]); ctx.strokeStyle = `rgba(${GRID[0]},${GRID[1]},${GRID[2]},.28)`;
      ctx.beginPath(); fp.forEach((q,i) => i ? ctx.lineTo(q[0],q[1]) : ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.stroke();
      ctx.setLineDash([]);
    }

    // ---- hidden-line removal: each solid as 6 outward planes in view space
    const FACES = [[0,1,2],[4,7,6],[0,4,5],[1,5,6],[2,6,7],[3,7,4]];
    const planes = g.solids.map(sv => {
      const w = (Array.isArray(sv) ? sv : sv.v).map(V), c = [0,0,0], nv = w.length;
      w.forEach(q => { c[0]+=q[0]/nv; c[1]+=q[1]/nv; c[2]+=q[2]/nv; });
      return (Array.isArray(sv) ? FACES : sv.f).map(([i,j,k]) => {
        const A=w[i],B=w[j],Cc=w[k], u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]], v=[Cc[0]-A[0],Cc[1]-A[1],Cc[2]-A[2]];
        let n=[u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
        let h = n[0]*A[0]+n[1]*A[1]+n[2]*A[2];
        if (n[0]*c[0]+n[1]*c[1]+n[2]*c[2] > h) { n=[-n[0],-n[1],-n[2]]; h=-h; }
        return [n[0],n[1],n[2],h];
      });
    });
    const hidden = q => {                       // ray camera (0,0,L) → q
      const d0=q[0], d1=q[1], d2=q[2]-L;
      for (const pl of planes) {
        let tE = 0, tL = 1, ok = true;
        for (const [a,b,c,h] of pl) {
          const den = a*d0+b*d1+c*d2, num = h - c*L;
          if (Math.abs(den) < 1e-9) { if (num < 0) { ok=false; break; } continue; }
          const t = num/den;
          if (den > 0) { if (t < tL) tL = t; } else { if (t > tE) tE = t; }
          if (tE >= tL) { ok=false; break; }
        }
        if (ok && tE < .985 && tL > tE + 1e-4) return true;
      }
      return false;
    };

    // split every edge into short pieces, sort them into visible / hidden paths
    const paths = [0,1,2,3].map(() => [new Path2D(), new Path2D()]);
    for (const [a,b,c] of g.edges) {
      const A = V(a), B = V(b), sa = Pv(A), sb = Pv(B);
      const n = Math.max(2, Math.ceil(Math.hypot(sb[0]-sa[0], sb[1]-sa[1]) / 7));
      let prev = sa;
      for (let i = 1; i <= n; i++) {
        const t = i/n, m = (i-.5)/n;
        const Q = [A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t, A[2]+(B[2]-A[2])*t], q = Pv(Q);
        const M = [A[0]+(B[0]-A[0])*m, A[1]+(B[1]-A[1])*m, A[2]+(B[2]-A[2])*m];
        const pth = paths[c][hidden(M) ? 1 : 0];
        pth.moveTo(prev[0], prev[1]); pth.lineTo(q[0], q[1]); prev = q;
      }
    }
    for (let c = 0; c < 4; c++) { const tgt = focus === null ? 1 : focus === c ? 1.6 : .12; fa[c] += (tgt - fa[c]) * .18; }
    for (let c = 0; c < 4; c++) {
      const col = C[c];
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${fa[c] > 1 ? O.hiddenAlpha + (fa[c]-1)/.6*(.8-O.hiddenAlpha) : O.hiddenAlpha*fa[c]})`;
      ctx.stroke(paths[c][1]);
    }
    for (let c = 0; c < 4; c++) {
      const col = C[c];
      ctx.lineWidth = 1.6 * Math.max(1, fa[c]); ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${Math.min(1,fa[c])})`;
      ctx.stroke(paths[c][0]);
    }

    if (O.hud) {
      const cur = s.m > .5 ? s.to : s.from, ci = s.m > .5 ? (s.idx+1)%N : s.idx;
      idxEl.textContent = String(ci+1).padStart(2,'0') + ' / ' + String(N).padStart(2,'0');
      nameEl.textContent = cur.name;
      dots.forEach((d,i) => d.classList.toggle('on', i === ci));
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(64, now - last); last = now;
    if (seek !== null) { const d = seek - t; t = Math.abs(d) < 2 ? seek : t + d * Math.min(1, dt/160); if (t === seek) seek = null; }
    else if (!paused && visible) t += dt;
    if (visible) sway += dt/1000;
    draw();
  }
  let seek = null, focus = null; const fa = [1, 1, 1, 1];
  /** emphasise one material (0 wood, 1 leather, 2 concrete); null = all */
  function setFocus(c) { focus = c ?? null; }
  /** jump (with a quick morph) to stage k and hold there until play() */
  function goTo(k) { const C = N * O.period; seek = Math.floor(t / C) * C + k * O.period; pause(); }
  function play()  { paused = false; if (btn) btn.textContent = 'Pause'; }
  function pause() { paused = true;  if (btn) btn.textContent = 'Play'; }

  // drag to orbit
  let drag = null;
  wrap.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, userYaw, userPitch]; wrap.classList.add('cm-drag'); wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', e => { if (!drag) return;
    userYaw = drag[2] + (e.clientX - drag[0]) * .008; userPitch = drag[3] + (e.clientY - drag[1]) * .006; });
  const end = () => { drag = null; wrap.classList.remove('cm-drag'); };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);

  // don't burn CPU off-screen
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }); io.observe(host);

  resize(); raf = requestAnimationFrame(frame);
  return { play, pause, goTo, setFocus, destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.innerHTML = ''; } };
}


export { KEYFRAMES, OPTIONS };
