/* 動物特徵的 3D 動物（three.js）
   每隻動物用很多「橢圓球、圓錐棒」接起來，算成一整塊平滑的表面，再裝上骨頭，所以脖子、鼻子、尾巴、嘴巴可以動。
   座標：x 左右、y 往上、z 往前（臉的方向），地面是 y＝0。花紋（條紋、斑塊）用著色器畫，放大也清楚。
   動物都在 animal3d-zoo.js；這裡是做模型、骨頭、鏡頭的工具。 */
import * as T from './three-0.160.module.min.js';
import { ZOO } from './animal3d-zoo.js?v=1';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
const lin = c => new T.Color(c), V = a => new T.Vector3(a[0], a[1], a[2]);

/* ---------- 形狀：到表面的距離 ---------- */
function dist(p, x, y, z) {
  if (p.e) {
    x -= p.c[0]; y -= p.c[1]; z -= p.c[2]; const m = p.m, r = p.r; let a = x, b = y, c = z; if (m) { a = m[0] * x + m[1] * y + m[2] * z; b = m[3] * x + m[4] * y + m[5] * z; c = m[6] * x + m[7] * y + m[8] * z; }
    const u = a / r[0], v = b / r[1], w = c / r[2], k0 = Math.sqrt(u * u + v * v + w * w); if (k0 < 1e-4) return -Math.min(r[0], r[1], r[2]); const s = u / r[0], t = v / r[1], q = w / r[2]; return k0 * (k0 - 1) / Math.sqrt(s * s + t * t + q * q);
  }
  const f = p.f; x = (x - p.a[0]) / f[0]; y = (y - p.a[1]) / f[1]; z = (z - p.a[2]) / f[2]; const d = p.d, h = clamp((x * d[0] + y * d[1] + z * d[2]) / p.dd), a = x - d[0] * h, b = y - d[1] * h, c = z - d[2] * h; return (Math.sqrt(a * a + b * b + c * c) - p.r1 - (p.r2 - p.r1) * h) * p.fm;
}
function sdf(L, x, y, z) { let d = 1e3; for (let i = 0; i < L.length; i++) { const e = dist(L[i], x, y, z), k = L[i].k, h = k - Math.abs(d - e); d = Math.min(d, e); if (h > 0) d -= h * h / k * .25; } return d; }

/* ---------- 把形狀變成網格（surface nets），只算表面附近 ---------- */
function meshOf(P, n) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of P) for (let i = 0; i < 3; i++) { const e = p.e ? [[p.c[i], p.R]] : [[p.a[i], p.r1 * p.f[i]], [p.b[i], p.r2 * p.f[i]]]; for (const [c, r] of e) { lo[i] = Math.min(lo[i], c - r); hi[i] = Math.max(hi[i], c + r); } }
  const h = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / n, S = 8, N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i] + 4 * h) / h / S) * S), X = N[0] + 1, Y = N[1] + 1, XY = X * Y, o = lo.map(v => v - 2 * h), F = new Float32Array(XY * (N[2] + 1)).fill(9), I = new Int32Array(F.length).fill(-1), hd = S * h * .87, blocks = [];
  for (let bz = 0; bz < N[2]; bz += S) for (let by = 0; by < N[1]; by += S) for (let bx = 0; bx < N[0]; bx += S) {
    const cx = o[0] + (bx + S / 2) * h, cy = o[1] + (by + S / 2) * h, cz = o[2] + (bz + S / 2) * h, L = P.filter(p => Math.hypot(cx - p.o[0], cy - p.o[1], cz - p.o[2]) - p.R < hd + .16); if (!L.length || Math.abs(sdf(L, cx, cy, cz)) > hd * 2.2) continue;
    for (let k = 0; k <= S; k++) for (let j = 0; j <= S; j++) for (let i = 0; i <= S; i++) { const q = bx + i + (by + j) * X + (bz + k) * XY; if (F[q] === 9) F[q] = sdf(L, o[0] + (bx + i) * h, o[1] + (by + j) * h, o[2] + (bz + k) * h); } blocks.push([bx, by, bz, L]);
  }
  const pos = [], own = [], C = [0, 1, X, X + 1, XY, XY + 1, XY + X, XY + X + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], tri = [];
  for (const [bx, by, bz, L] of blocks) for (let k = bz; k < bz + S; k++) for (let j = by; j < by + S; j++) for (let i = bx; i < bx + S; i++) {
    const q = i + j * X + k * XY; let m = 0; for (let c = 0; c < 8; c++) if (F[q + C[c]] < 0) m |= 1 << c; if (!m || m === 255) continue; let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const u = F[q + C[a]], t = u / (u - F[q + C[b]]); x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); c++; }
    I[q] = pos.length / 3; pos.push(o[0] + (i + x / c) * h, o[1] + (j + y / c) * h, o[2] + (k + z / c) * h); own.push(L);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? tri.push(a, b, c, a, c, d) : tri.push(a, c, b, a, d, c); };
  for (const [bx, by, bz] of blocks) for (let k = bz; k < bz + S; k++) for (let j = by; j < by + S; j++) for (let i = bx; i < bx + S; i++) { const q = i + j * X + k * XY, s = F[q] < 0; if (I[q] < 0) continue; if (j && k && s !== F[q + 1] < 0) quad(I[q], I[q - X], I[q - X - XY], I[q - XY], !s ? 0 : 1); if (i && k && s !== F[q + X] < 0) quad(I[q], I[q - XY], I[q - XY - 1], I[q - 1], !s ? 0 : 1); if (i && j && s !== F[q + XY] < 0) quad(I[q], I[q - 1], I[q - 1 - X], I[q - X], !s ? 0 : 1); }
  /* 每個點推回真正的表面，順便算法線、顏色、陰影角落、跟哪根骨頭走 */
  const M = own.length, nor = new Float32Array(M * 3), col = new Float32Array(M * 3), si = new Uint16Array(M * 4), sw = new Float32Array(M * 4), e = h * .5, K = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]], bw = new Float32Array(64);
  for (let v = 0; v < M; v++) {
    const L = own[v]; let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], nx, ny, nz;
    for (let it = 0; it < 2; it++) { nx = ny = nz = 0; for (const c of K) { const d = sdf(L, x + c[0] * e, y + c[1] * e, z + c[2] * e); nx += c[0] * d; ny += c[1] * d; nz += c[2] * d; } const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (it) break; const d = clamp(sdf(L, x, y, z), -h, h); x -= nx * d; y -= ny * d; z -= nz * d; }
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; nor[v * 3] = nx; nor[v * 3 + 1] = ny; nor[v * 3 + 2] = nz;
    const ds = L.map(p => dist(p, x, y, z)), dm = Math.min(...ds); let r = 0, g = 0, b = 0, W = 0; bw.fill(0); L.forEach((p, i) => { const w = Math.exp((dm - ds[i]) / .011) * (p.w || 1); r += p.col.r * w; g += p.col.g * w; b += p.col.b * w; W += w; bw[p.bi] += Math.exp((dm - ds[i]) / (p.soft || .045)); });
    let ao = 1; for (const s of [.07, .16]) ao *= .55 + .45 * clamp(sdf(L, x + nx * s, y + ny * s, z + nz * s) / s); ao = mix(1, ao, .75) / W; col[v * 3] = r * ao; col[v * 3 + 1] = g * ao; col[v * 3 + 2] = b * ao;
    let t = 0; for (let i = 0; i < 4; i++) { let m = 0; for (let j = 1; j < 64; j++) if (bw[j] > bw[m]) m = j; si[v * 4 + i] = m; sw[v * 4 + i] = bw[m]; t += bw[m]; bw[m] = 0; } for (let i = 0; i < 4; i++) sw[v * 4 + i] /= t;
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(col, 3)); G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); G.setIndex(tri); return G;
}

/* ---------- 皮膚：花紋、毛的細紋、邊緣柔光 ---------- */
const NOISE = `
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
vec2 vor(vec3 x){ vec3 p = floor(x), f = fract(x); vec2 r = vec2(8.); for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec3 b = vec3(float(i), float(j), float(k)), q = p + b; vec3 o = vec3(h3(q), h3(q + 7.3), h3(q + 13.7)); float d = length(b + o - f); if (d < r.x) r = vec2(d, r.x); else if (d < r.y) r.y = d; } return r; }
`;
export const glsl = c => { const k = lin(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
function skinMat(o) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? .82 }), fur = (o.fur ?? .5).toFixed(3), fs = (o.fs ?? 46).toFixed(1);
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; varying vec3 vRN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position; vRN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; varying vec3 vRN;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 r = vR, n = normalize(vRN); vec3 c = diffuseColor.rgb; ${o.skin || ''}\n float fu = ns(r * vec3(${fs}, ${fs} * .35, ${fs})) * .6 + ns(r * ${fs} * 2.3) * .4; c *= 1. + (fu - .5) * .42 * ${fur}; diffuseColor.rgb = c; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nnormal = normalize(normal + (vec3(ns(vR * ${fs} * 1.3), ns(vR * ${fs} * 1.3 + 9.), .5) - .5) * .34 * ${fur});`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (diffuseColor.rgb * .8 + .05) * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * .42;');
  }; m.customProgramCacheKey = () => o.id; return m;
}

/* ---------- 做一隻動物 ---------- */
const plain = {}, mat = (c, r = .5, x = {}) => plain[c + r + JSON.stringify(x)] ||= new T.MeshStandardMaterial({ color: c, roughness: r, ...x });
function build(id) {
  const Z = ZOO[id], P = [], bones = [], B = {}, ex = [], K0 = Z.k ?? .09;
  const own = n => { if (!B[n]) throw Error(id + ' 沒有骨頭 ' + n); return B[n]; };
  const b = {
    T, mat, bone(n, parent, p) { const o = new T.Bone(); o.name = n; o.p0 = V(p); if (parent) { const q = own(parent); o.position.copy(o.p0).sub(q.p0); q.add(o); } else o.position.copy(o.p0); o.r0 = o.position.clone(); o.i = bones.length; bones.push(o); B[n] = o; return o; },
    // 一串骨頭：pts 是中心線，rs 是粗細
    chain(n, parent, pts, rs, c, k = .1, f, m) { if (m) { const cv = new T.CatmullRomCurve3(pts.map(V), false, 'centripetal'), L = pts.length - 1; const rr = rs; pts = []; rs = []; for (let i = 0; i <= m; i++) { const u = i / m * L, j = Math.min(L - 1, Math.floor(u)); pts.push(cv.getPoint(i / m).toArray()); rs.push(mix(rr[j], rr[j + 1], u - j)); } }
      pts.slice(0, -1).forEach((p, i) => { b.bone(n + i, i ? n + (i - 1) : parent, p); b.p(n + i, typeof c === 'function' ? c(i) : c, p, pts[i + 1], rs[i], rs[i + 1], m && i ? .012 : k, f); }); return pts.length - 1; },
    p(bn, c, a, e, r1, r2 = r1, k = K0, f = [1, 1, 1], x = {}) { const d = [0, 1, 2].map(i => (e[i] - a[i]) / f[i]), o = [0, 1, 2].map(i => (a[i] + e[i]) / 2); P.push({ bi: own(bn).i, col: lin(c), k, a, b: e, r1, r2, f, fm: Math.min(...f), d, dd: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-6, o, R: Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]) / 2 + Math.max(r1, r2) * Math.max(...f), ...x }); return b; },
    e(bn, c, o, r, rot, k = K0, x = {}) { let m = null; if (rot) { const e = new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).elements; m = [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10]]; } P.push({ e: 1, bi: own(bn).i, col: lin(c), k, c: o, r, m, o, R: Math.max(...r), ...x }); return b; },
    sym(fn) { fn(1, 'L'); fn(-1, 'R'); return b; },
    tilt: (h, a) => ([x, y, z]) => { const u = y - h[1], v = z - h[2], c = Math.cos(a), s = Math.sin(a); return [x, h[1] + u * c - v * s, h[2] + u * s + v * c]; },
    // 東西裝在骨頭上（座標用整隻動物的座標）
    add(bn, geo, m, p, rot, s) { ex.push(() => { const o = new T.Mesh(geo, m); o.position.copy(V(p)).sub(own(bn).p0); if (rot) o.rotation.set(...rot); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.castShadow = true; own(bn).add(o); return o; }); return b; },
    late(fn) { ex.push(() => fn(B, surf)); return b; },
    eye(bn, p, r, o = {}) { ex.push(() => eye(own(bn), surf(p, -(o.in ?? .35) * r), r, o)); return b; },
    dot(bn, p, r, c, s = [1, 1, .5], ro = .3) { ex.push(() => { const q = surf(p, 0), o = new T.Mesh(new T.SphereGeometry(r, 20, 14), mat(c, ro)); o.position.copy(q.p).sub(own(bn).p0); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), q.n); o.scale.set(...s); own(bn).add(o); }); return b; },
    line(bn, pts, r, c) { ex.push(() => { const q = new T.CatmullRomCurve3(pts.map(V)).getPoints(14).map(v => surf([v.x, v.y, v.z], r * .1).p), o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(q), 28, r, 7), mat(c, .7)); o.position.copy(own(bn).p0).negate(); own(bn).add(o); }); return b; },
    whisk(bn, p, c = '#5b5b5b', l = .3) { b.sym(s => { for (let i = -1; i <= 1; i++) ex.push(() => { const q = surf([p[0] * s, p[1] + i * .025, p[2]], 0).p, d = new T.Vector3(s, i * .22, .12).normalize(), g = new T.CylinderGeometry(.0015, .004, l, 5); g.translate(0, l / 2, 0); const o = new T.Mesh(g, mat(c, .6)); o.position.copy(q).sub(own(bn).p0); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); own(bn).add(o); }); }); return b; },
  };
  const surf = (p, out) => { let [x, y, z] = p, n = new T.Vector3(); for (let i = 0; i < 9; i++) { const e = .004, d = sdf(P, x, y, z); n.set(sdf(P, x + e, y, z) - d, sdf(P, x, y + e, z) - d, sdf(P, x, y, z + e) - d).normalize(); x -= n.x * d * .9; y -= n.y * d * .9; z -= n.z * d * .9; } return { p: new T.Vector3(x, y, z).addScaledVector(n, out), n }; };
  b.bone('root', null, [0, 0, 0]); Z.make(b);
  const eyes = []; function eye(bo, q, r, o) {
    const g = new T.Group(); g.position.copy(q.p).sub(bo.p0); const n = o.dir ? V(o.dir).normalize() : q.n; g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), n); bo.add(g); const ball = (R, m, x, y, z, s) => { const w = new T.Mesh(new T.SphereGeometry(R, 28, 20), m); w.position.set(x, y, z); if (s) w.scale.set(...s); g.add(w); return w; };
    ball(r, o.white ? mat('#ffffff', .18) : mat('#1a1412', .08), 0, 0, 0); if (o.white) { if (o.iris) ball(r * .8, mat(o.iris, .15), 0, 0, r * .36, [1, 1, .84]); ball(r * (o.pu ?? .5), mat('#120d0c', .06), 0, 0, r * (o.iris ? .72 : .62), [o.slit ?? 1, 1, .8]); }
    const hl = new T.MeshBasicMaterial({ color: '#ffffff' }); ball(r * .2, hl, -r * .32, r * .4, r * (o.white ? 1.02 : .86)); ball(r * .09, hl, r * .3, -r * .22, r * (o.white ? 1.02 : .92)); eyes.push(g);
  }
  const geo = meshOf(P, Z.n || 128);
  const mesh = new T.SkinnedMesh(geo, skinMat({ id, ...Z })); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.add(bones[0]); bones[0].updateMatrixWorld(true); mesh.bind(new T.Skeleton(bones)); for (const f of ex) f();
  const g = new T.Group(); g.add(mesh); const A = { id, Z, g, mesh, B, bones, eyes, yaw: Z.yaw ?? -.6 };
  /* 自動取景：照預設角度，把整隻放進畫面 */
  const p = geo.attributes.position, c = Math.cos(A.yaw), s = Math.sin(A.yaw); let x0 = 9, x1 = -9, y1 = 0; const see = (x, y, z) => { const u = x * c + z * s; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y1 = Math.max(y1, y); }; for (let i = 0; i < p.count; i += 7) see(p.getX(i), p.getY(i), p.getZ(i)); for (const q of Z.tail || []) see(...q); const fit = () => [x1 - x0, y1, (x0 + x1) / 2]; A.f0 = fit(); for (const q of Z.ext || []) see(...q); A.f1 = fit(); return A;   // f0 平常、f1 特色動作時要的寬、高、中心
}

/* ---------- 畫面 ---------- */
export function create(canvas) {
  const rd = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.setClearColor(0, 0);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .5, 60); sc.add(new T.HemisphereLight('#ffffff', '#cfc6b4', 2.1)); const sun = new T.DirectionalLight('#fff4e0', 2.2); sun.position.set(-3, 6.5, 5); sun.target.position.set(0, .8, 0); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2.8, right: 2.8, top: 2.8, bottom: -2.8, near: 1, far: 16 }); sun.shadow.bias = -.0012; sun.shadow.normalBias = .025; sun.shadow.radius = 4; const rim = new T.DirectionalLight('#dfeaff', .8); rim.position.set(4, 3, -4); sc.add(sun, sun.target, rim);
  const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: .16 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; sc.add(floor);
  const zoo = {}, get = id => zoo[id] ||= build(id); let A = null, t = 0, k = 0, want = 0, act = 0, spin = 0, goal = 0, W = 0, H = 0, sharp = 2, slow = 0, blink = 2;
  function pose(a, time, kk, at) {
    for (const o of a.bones) { o.position.copy(o.r0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); } const s = Math.sin(time * 1.7);
    a.Z.idle && a.Z.idle(a.B, time, s, 1 - kk); a.Z.feat(a.B, ease(kk), at, a); const e = blink < .16 ? Math.max(.08, Math.abs(blink - .08) / .08) : 1; for (const g of a.eyes) g.scale.set(1, e, 1);
  }
  const fp = new T.Vector3(), tv = new T.Vector3();
  function view(a, w, h, kk, sp) {
    const e = ease(kk), [aw, ah, ac] = a.f0.map((v, i) => mix(v, a.f1[i], e)); a.g.rotation.y = a.yaw + sp; a.g.updateMatrixWorld(true); const f = Math.tan(11 * PI / 180), as = w / h, pad = 1.13; cam.aspect = as; const d0 = Math.max(ah * pad / 2 / f, aw * pad / 2 / f / as) + .5, F = a.Z.focus; fp.set(...F.p); const bo = a.B[F.b]; fp.sub(bo.p0); bo.localToWorld(fp);
    const z = ease(kk), zoom = F.z || 1.25, cx = mix(sp ? ac * Math.max(0, 1 - Math.abs(sp)) : ac, fp.x, z * Math.max(0, 1 - 1 / zoom) * 1.25), cy = mix(ah * .5, fp.y, z * Math.max(0, 1 - 1 / zoom) * 1.25), d = d0 / mix(1, zoom, z), up = a.Z.up ?? .16;
    cam.position.set(cx, cy + d * up, d * Math.sqrt(1 - up * up)); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; if (w !== W || h !== H) { W = w; H = h; rd.setPixelRatio(Math.min(sharp, window.devicePixelRatio || 1)); rd.setSize(w, h, false); } return true; }
  function draw(dt = 0) { if (!A || !size()) return; t += dt; blink -= dt; if (blink < 0) blink = 2 + Math.random() * 3; k = clamp(k + (want ? dt / .7 : -dt / .6)); if (want) act += dt; spin += (goal - spin) * (1 - Math.exp(-dt * 12)); pose(A, t, k, act); view(A, W, H, k, spin); rd.render(sc, cam); }
  let on = false, raf = 0, prev = 0; const loop = n => { if (!on) return; raf = requestAnimationFrame(loop); const dt = Math.min(.1, (n - prev) / 1000 || 0); prev = n; draw(dt); api.after && api.after(); slow = dt > .04 ? slow + 1 : Math.max(0, slow - 1); if (slow > 80 && sharp > 1) { sharp = sharp > 1.5 ? 1.5 : 1; slow = 0; W = 0; } };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; api.onlost && api.onlost(); });
  const api = {
    has: id => !!ZOO[id], get, show(id, feat = false) { const n = get(id); if (A !== n) { if (A) sc.remove(A.g); A = n; sc.add(A.g); k = 0; spin = goal = 0; } want = feat ? 1 : 0; act = 0; if (!feat) k = 0; },
    feature(v = true) { if (v && !want) act = 0; want = v ? 1 : 0; }, turn(dx) { goal += dx * .011; }, front() { goal = Math.round(goal / (2 * PI)) * 2 * PI; },
    // 要圈起來的地方：畫面座標（px）和半徑
    ring() { if (!A || !W) return null; const F = A.Z.focus; tv.copy(fp).project(cam); const x = (tv.x + 1) / 2 * W, y = (1 - tv.y) / 2 * H, d = cam.position.distanceTo(fp); return { x, y, r: F.r / d / Math.tan(11 * PI / 180) * H / 2, k }; },
    snap(id, px = 300, feat = 0, sp = 0, at = 1.2) { const n = get(id), was = A; if (was) sc.remove(was.g); sc.add(n.g); const bl = blink; blink = 2; pose(n, .6, feat, at); view(n, px, px, feat, sp); rd.setPixelRatio(1); rd.setSize(px, px, false); rd.render(sc, cam); const u = canvas.toDataURL('image/png'); sc.remove(n.g); if (was) sc.add(was.g); W = 0; blink = bl; if (was) draw(0); return u; },
    draw, start() { if (on) return; on = true; prev = performance.now(); raf = requestAnimationFrame(loop); }, stop() { on = false; cancelAnimationFrame(raf); }, info: rd.info, get k() { return k; },
  }; return api;
}
