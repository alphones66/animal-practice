/* 15 隻動物。make：身體怎麼接；idle：平常的小動作；feat：把特色演出來（k 0～1、t 秒）；focus：要圈起來的地方。 */
import * as T from './three-0.160.module.min.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
const L3 = c => { const k = new T.Color(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
// 四條腿：x、z 是位置，top 是腿根的高度
const legs = (b, c, hoof, xs, zs, top, r1, r2, r3, hr) => b.sym((s, n) => zs.forEach((z, i) => { const kn = [xs * s, top * .5, z + (i ? -.02 : .02)]; b.bone('leg' + i + n, 'body', [xs * s, top, z]); b.p('leg' + i + n, c, [xs * s, top, z], kn, r1, r2, .12); b.p('leg' + i + n, c, kn, [xs * s, .06, z], r2 * .95, r3, .05); b.p('leg' + i + n, hoof, [xs * s, .1, z], [xs * s, hr * .55, z + .02], r3 * 1.05, hr, .02); }));
const walk = (B, t, a) => { for (const [n, p] of [['leg0L', 0], ['leg1R', 0], ['leg0R', PI], ['leg1L', PI]]) if (B[n]) B[n].rotation.x = sin(t * 4 + p) * a; };

export const ZOO = {
  giraffe: {
    yaw: -.85, n: 170, fur: .35, up: .1, ext: [[0, 3.02, .9]], focus: { b: 'neck2', p: [0, 1.95, .58], r: .6, z: .95 },
    skin: `{ vec3 q = r * vec3(5.2, 4.7, 5.2) + ns(r * 6.) * .35; vec2 v = vor(q); float w = smoothstep(.07, .13, v.y - v.x); float fade = smoothstep(.42, .75, r.y) * (1. - smoothstep(2.42, 2.6, r.y)); float br = smoothstep(.72, .5, diffuseColor.b / max(diffuseColor.r, .01)); c = mix(c, ${L3('#b4652a')} * (.82 + .36 * h3(floor(q))) * (diffuseColor.r + .12), w * fade * br); }`,
    make(b) {
      const c = '#f6d9a0', d = '#5a3a22', H = '#efc98a';
      b.bone('body', 'root', [0, 1.2, 0]); b.e('body', c, [0, 1.24, -.02], [.27, .3, .52], [-.16, 0, 0]); b.e('body', c, [0, 1.36, .3], [.23, .3, .27]); b.e('body', c, [0, 1.18, -.36], [.23, .26, .24]);
      legs(b, c, d, .15, [.33, -.38], 1.12, .125, .07, .05, .075);
      b.chain('neck', 'body', [[0, 1.45, .38], [0, 1.75, .5], [0, 2.05, .61], [0, 2.32, .71], [0, 2.58, .8]], [.2, .155, .13, .112, .1], c, .12);
      for (let i = 0; i < 4; i++) { const y = 1.5 + i * .28, z = .22 + i * .115; b.p('neck' + i, '#8a4f25', [0, y, z + .06], [0, y + .28, z + .165], .045, .045, .03, [.6, 1, 1]); }
      b.bone('head', 'neck3', [0, 2.62, .82]); b.e('head', H, [0, 2.68, .88], [.125, .125, .16]); b.p('head', H, [0, 2.67, .92], [0, 2.55, 1.2], .11, .075, .09); b.e('head', '#f7e6c4', [0, 2.535, 1.235], [.078, .062, .07], null, .05);
      b.sym((s, n) => { b.bone('ear' + n, 'head', [.1 * s, 2.72, .8]); b.e('ear' + n, H, [.21 * s, 2.735, .77], [.12, .05, .025], [0, 0, .25 * s], .04); b.p('head', H, [.05 * s, 2.78, .84], [.062 * s, 2.93, .81], .027, .022, .04); b.e('head', d, [.064 * s, 2.955, .805], [.036, .034, .036], null, .015); b.eye('head', [.13 * s, 2.7, .97], .034); b.dot('head', [.035 * s, 2.55, 1.32], .011, '#6b4a35'); });
      b.line('head', [[-.055, 2.5, 1.28], [0, 2.487, 1.33], [.055, 2.5, 1.28]], .005, '#7a4c33');
      b.chain('tail', 'body', [[0, 1.3, -.52], [0, 1.05, -.66], [0, .8, -.68]], [.035, .022, .018], c, .05); b.e('tail1', d, [0, .72, -.68], [.04, .1, .04], null, .03);
    },
    idle(B, t, s) { B.neck0.rotation.x = s * .02; B.head.rotation.y = sin(t * .6) * .25; B.earL.rotation.z = Math.max(0, sin(t * 2.3)) * .3; B.earR.rotation.z = -Math.max(0, sin(t * 2.3 + 1)) * .3; B.tail0.rotation.z = sin(t * 2) * .25; },
    feat(B, k, t) { const up = .5 + .5 * sin(t * 1.5 - .6); for (let i = 1; i < 4; i++) B['neck' + i].position.multiplyScalar(1 + .16 * k * up); B.head.position.multiplyScalar(1 + .1 * k * up); B.neck0.rotation.x += k * .16 * (1 - up); B.neck1.rotation.z = k * sin(t * 1.5) * .06; B.neck2.rotation.z = k * sin(t * 1.5) * .06; },
  },
  monkey: {
    yaw: -.35, n: 140, fur: .75, up: .1, focus: { b: 'tail13', p: [.86, .95, -.42], r: .62, z: .97 },
    make(b) {
      const c = '#9a6236', f = '#f3cfa5', d = '#7a4a28';
      b.bone('body', 'root', [0, .45, 0]); b.e('body', c, [0, .72, -.02], [.27, .36, .23]); b.e('body', '#d9a877', [0, .7, .1], [.17, .26, .16], null, .03); b.e('body', c, [0, .48, -.03], [.27, .2, .23]);
      b.bone('head', 'body', [0, 1.06, .02]); b.e('head', c, [0, 1.3, .03], [.28, .27, .26], null, .06); b.sym(s => b.e('head', f, [.085 * s, 1.36, .2], [.12, .12, .1], null, .03)); b.e('head', f, [0, 1.22, .22], [.16, .115, .13], null, .04); b.e('head', c, [0, 1.56, .06], [.07, .07, .06], [.4, 0, 0], .08);
      b.sym((s, n) => {
        b.e('head', c, [.3 * s, 1.31, 0], [.1, .115, .05], null, .03); b.e('head', f, [.31 * s, 1.31, .035], [.065, .078, .035], null, .01); b.eye('head', [.09 * s, 1.37, .3], .044); b.dot('head', [.022 * s, 1.265, .35], .01, '#6b3f28');
        b.bone('arm' + n, 'body', [.22 * s, .95, .02]); b.p('arm' + n, c, [.2 * s, .94, .02], [.4 * s, .7, .1], .085, .062, .1); b.bone('fore' + n, 'arm' + n, [.4 * s, .7, .1]); b.p('fore' + n, c, [.4 * s, .7, .1], [.3 * s, .5, .32], .06, .05, .04); b.e('fore' + n, f, [.28 * s, .47, .36], [.06, .05, .07], null, .03);
        b.p('body', c, [.17 * s, .42, .02], [.36 * s, .42, .27], .12, .085, .1); b.p('body', c, [.36 * s, .42, .27], [.29 * s, .1, .2], .075, .055, .05); b.e('body', f, [.3 * s, .055, .3], [.075, .052, .15], [0, .2 * s, 0], .03);
      });
      b.line('head', [[-.09, 1.205, .33], [-.04, 1.18, .35], [.04, 1.18, .35], [.09, 1.205, .33]], .007, '#7a3f2a');
      b.chain('tail', 'body', [[0, .4, -.18], [.22, .22, -.4], [.5, .24, -.48], [.75, .46, -.47], [.86, .8, -.44], [.8, 1.14, -.42], [.84, 1.42, -.4], [1.03, 1.52, -.38], [1.17, 1.39, -.37], [1.1, 1.24, -.36]], [.062, .055, .052, .05, .049, .048, .046, .044, .042, .038], d, .05, undefined, 22);
    },
    idle(B, t, s) { B.head.rotation.z = sin(t * .9) * .08; B.head.rotation.y = sin(t * .6) * .2; for (let i = 5; i < 22; i++) B['tail' + i].rotation.z = sin(t * 1.2 - i * .17) * .011; B.body.scale.y = 1 + s * .008; },
    feat(B, k, t) { for (let i = 4; i < 22; i++) { B['tail' + i].rotation.z += k * sin(t * 2.6 - i * .2) * .055; B['tail' + i].rotation.x = k * cos(t * 2.6 - i * .17) * .02; } B.armL.rotation.z = -k * .2; B.foreR.rotation.x = -k * (.5 + .3 * sin(t * 5)); B.head.rotation.y += k * .3; },
  },
  mouse: {
    yaw: -.35, n: 130, fur: .6, up: .1, focus: { b: 'head', p: [0, 1.5, 0], r: .62, z: 1.05 },
    make(b) {
      const c = '#8f949e', l = '#e9e6e4', pk = '#f3a9ae';
      b.bone('body', 'root', [0, .3, 0]); b.e('body', c, [0, .48, -.02], [.33, .4, .3]); b.e('body', l, [0, .46, .12], [.24, .31, .2], null, .03); b.e('body', c, [0, .74, .02], [.22, .2, .2]);
      b.bone('head', 'body', [0, .92, .05]); b.e('head', c, [0, 1.12, .06], [.29, .26, .27], null, .07); b.p('head', c, [0, 1.08, .2], [0, 1.03, .42], .17, .07, .1); b.e('head', l, [0, .99, .27], [.13, .08, .15], null, .05); b.dot('head', [0, 1.05, .52], .045, '#e9808c', [1, .85, .8]);
      b.sym((s, n) => {
        b.bone('ear' + n, 'head', [.2 * s, 1.27, 0]); b.e('ear' + n, c, [.36 * s, 1.52, -.02], [.27, .27, .055], [0, .22 * s, 0], .05); b.e('ear' + n, pk, [.36 * s, 1.52, .028], [.205, .205, .035], [0, .22 * s, 0], .008);
        b.eye('head', [.12 * s, 1.17, .32], .052); b.bone('arm' + n, 'body', [.22 * s, .74, .1]); b.p('arm' + n, c, [.21 * s, .74, .08], [.24 * s, .56, .25], .075, .05, .07); b.e('arm' + n, pk, [.2 * s, .53, .31], [.045, .042, .055], null, .02);
        b.e('body', c, [.22 * s, .2, .05], [.14, .18, .2]); b.e('body', pk, [.2 * s, .04, .24], [.075, .042, .15], [0, .2 * s, 0], .025);
      });
      b.whisk('head', [.06, 1.04, .44], '#6a6a72', .27); b.line('head', [[-.06, .965, .42], [0, .95, .45], [.06, .965, .42]], .006, '#7a4a50');
      b.chain('tail', 'body', [[0, .15, -.26], [.12, .07, -.5], [.4, .06, -.62], [.68, .12, -.55], [.86, .3, -.45]], [.05, .038, .032, .027, .016], pk, .04, undefined, 14);
    },
    idle(B, t) { B.head.rotation.z = sin(t * 1.1) * .06; for (let i = 2; i < 14; i++) B['tail' + i].rotation.y = sin(t * 1.4 - i * .15) * .03; },
    feat(B, k, t) { B.earL.rotation.z = k * sin(t * 6) * .16; B.earR.rotation.z = -k * sin(t * 6) * .16; const s = 1 + k * .12 * (.5 + .5 * sin(t * 3)); B.earL.scale.setScalar(s); B.earR.scale.setScalar(s); B.head.rotation.x = k * .06; },
  },
  owl: {
    yaw: -.3, n: 140, fur: .55, fs: 30, up: .06, focus: { b: 'head', p: [0, 1.44, .3], r: .46, z: 1.22 },
    skin: `if (diffuseColor.b < .5) { vec3 q = vec3(atan(r.x, r.z + .02) * 5., r.y * 11., 0.); float row = floor(q.y); float x = fract(q.x + mod(row, 2.) * .5) - .5; float y = fract(q.y); float e = smoothstep(.30, .42, length(vec2(x * 1.05, (y - .72) * .8))); float f = (1. - smoothstep(1.12, 1.25, r.y)) * smoothstep(.12, .22, r.y); c *= 1. - e * .38 * f; }`,
    make(b) {
      const c = '#a5764a', d = '#7b5231', l = '#e2c59c', w = '#f3e6cf';
      b.bone('body', 'root', [0, .2, 0]); b.e('body', c, [0, .72, -.02], [.41, .56, .35]); b.e('body', l, [0, .7, .12], [.31, .46, .26], null, .03);
      b.bone('head', 'body', [0, 1.16, 0]); b.e('head', c, [0, 1.4, 0], [.42, .33, .34], null, .1); b.sym((s, n) => {
        b.p('head', d, [.24 * s, 1.62, .02], [.35 * s, 1.83, .0], .08, .02, .1); b.e('head', w, [.165 * s, 1.42, .24], [.2, .21, .13], [0, .25 * s, 0], .03);
        b.eye('head', [.165 * s, 1.43, .4], .135, { white: 1, iris: '#f7b51d', pu: .5, in: .5, dir: [.12 * s, 0, 1] });
        b.bone('wing' + n, 'body', [.34 * s, 1.05, -.02]); b.e('wing' + n, d, [.4 * s, .7, -.06], [.1, .42, .25], [.12, 0, .1 * s], .04); for (const x of [-.06, 0, .06]) b.p('body', '#e0a23a', [(.17 + x) * s, .16, .16], [(.17 + x * 1.5) * s, .05, .3], .035, .025, .02);
      });
      b.p('head', '#e6a22e', [0, 1.37, .35], [0, 1.26, .43], .06, .018, .015); b.e('body', d, [0, .22, -.28], [.16, .2, .1], [.5, 0, 0]);
      const g = new T.CylinderGeometry(.1, .1, 1.5, 20); g.rotateZ(PI / 2); b.add('root', g, b.mat('#8a6a4a', .95), [0, .0, .18]);
    },
    idle(B, t, s) { B.head.rotation.y = sin(t * .5) * .35; B.head.rotation.z = sin(t * .8) * .05; B.body.scale.y = 1 + s * .006; },
    feat(B, k, t, a) { B.head.rotation.y *= 1 - k; B.head.rotation.z = k * sin(t * 1.4) * .18; for (const e of a.eyes) { const s = 1 + k * (.14 + .1 * sin(t * 3)); e.userData.s = s; } B.wingL.rotation.z = k * .12; B.wingR.rotation.z = -k * .12; },
  },
  elephant: {
    yaw: -.75, n: 150, fur: .28, fs: 22, rough: .9, up: .1, ext: [[0, 2.35, 2.3]], focus: { b: 'trunk3', p: [0, .95, 1.32], r: .72, z: 1 },
    skin: `c *= .93 + .1 * smoothstep(.35, .65, ns(vec3(r.x * 9., r.y * 34., r.z * 9.)));`,
    make(b) {
      const c = '#98a1ad', p = '#e3b4b4', n0 = '#e9e2d2';
      b.bone('body', 'root', [0, 1, 0]); b.e('body', c, [0, 1.15, -.2], [.52, .52, .74]); b.e('body', c, [0, 1.2, -.55], [.45, .46, .42]);
      b.sym((s, n) => [.28, -.62].forEach((z, i) => { const q = 'leg' + i + n; b.bone(q, 'body', [.27 * s, .85, z]); b.p(q, c, [.26 * s, .85, z], [.27 * s, .14, z], .22, .165, .14); b.e(q, c, [.27 * s, .08, z + .015], [.18, .085, .19], null, .05); for (const x of [-.09, 0, .09]) b.dot(q, [(.27 + x) * s, .06, z + .24], .038, n0, [1, .8, .4], .6); }));
      b.bone('head', 'body', [0, 1.45, .42]); b.e('head', c, [0, 1.55, .66], [.34, .38, .34], null, .14); b.e('head', c, [0, 1.8, .6], [.24, .16, .22], null, .12); b.p('head', c, [0, 1.35, .75], [0, 1.18, .88], .17, .09, .12);
      b.chain('trunk', 'head', [[0, 1.5, .92], [0, 1.27, 1.1], [0, 1.02, 1.17], [0, .77, 1.18], [0, .54, 1.18], [0, .35, 1.23], [0, .24, 1.35], [0, .27, 1.47]], [.19, .15, .13, .112, .098, .086, .078, .07], c, .1);
      b.sym((s, n) => {
        b.bone('ear' + n, 'head', [.28 * s, 1.6, .5]); b.e('ear' + n, c, [.5 * s, 1.44, .26], [.34, .43, .045], [0, .72 * s, -.1 * s], .05); b.e('ear' + n, p, [.53 * s, 1.43, .29], [.26, .34, .03], [0, .72 * s, -.1 * s], .01);
        b.eye('head', [.24 * s, 1.58, .9], .04); b.p('head', '#fbf6e9', [.15 * s, 1.27, .9], [.19 * s, 1.1, 1.12], .042, .036, .02); b.p('head', '#fbf6e9', [.19 * s, 1.1, 1.12], [.18 * s, 1.1, 1.28], .036, .012, .01);
      });
      b.chain('tail', 'body', [[0, 1.3, -.94], [0, 1.02, -1.06], [0, .76, -1.06]], [.045, .03, .024], c, .05); b.e('tail1', '#4b4f57', [0, .7, -1.06], [.04, .09, .04], null, .02);
    },
    idle(B, t, s) { const e = .12 + .14 * sin(t * 1.6); B.earL.rotation.y = -e * 1.6; B.earR.rotation.y = e * 1.6; for (let i = 1; i < 7; i++) B['trunk' + i].rotation.z = sin(t * 1.3 - i * .35) * .045; B.tail0.rotation.z = sin(t * 2.1) * .25; B.head.rotation.x = s * .015; },
    feat(B, k, t) { const u = .82 + .18 * sin(t * 2); B.trunk0.rotation.x = -k * .5 * u; for (let i = 1; i < 7; i++) B['trunk' + i].rotation.x = -k * (i < 4 ? .52 : .3) * u; B.head.rotation.x -= k * .12; B.trunk5.rotation.x += k * .5 * sin(t * 4); },
  },
  rabbit: {
    yaw: -.5, n: 140, fur: .8, up: .1, focus: { b: 'head', p: [0, 1.52, .06], r: .52, z: 1.02 },
    make(b) {
      const c = '#f4efe9', g = '#e3d9cf', p = '#f5b5bd';
      b.bone('body', 'root', [0, .2, 0]); b.e('body', c, [0, .45, -.16], [.33, .37, .42]); b.e('body', c, [0, .56, .1], [.24, .3, .24]); b.e('body', '#ffffff', [0, .62, .22], [.15, .17, .13], null, .08); b.e('body', '#ffffff', [0, .34, -.58], [.13, .13, .12], null, .03);
      b.bone('head', 'body', [0, .8, .16]); b.e('head', c, [0, 1, .22], [.235, .225, .26], null, .06); b.sym(s => b.e('head', '#ffffff', [.055 * s, .925, .43], [.075, .06, .06], null, .03)); b.dot('head', [0, .985, .53], .032, '#ee8f9c', [1, .75, .7]);
      b.sym((s, n) => {
        const pts = [[.105 * s, 1.14, .14], [.165 * s, 1.4, .1], [.225 * s, 1.65, .05], [.27 * s, 1.9, 0]]; b.chain('ear' + n, 'head', pts, [.06, .086, .078, .026], c, .03, [1, 1, .48]); for (let i = 0; i < 3; i++) { const q = v => [v[0], v[1], v[2] + .035]; b.p('ear' + n + i, p, q(pts[i]), q(pts[i + 1]), [.028, .054, .046][i], [.054, .046, .012][i], .02, [1, 1, .4]); }
        b.eye('head', [.17 * s, 1.05, .37], .046, { dir: [.75 * s, .08, .65] }); b.p('body', c, [.13 * s, .42, .24], [.13 * s, .1, .32], .085, .06, .07); b.e('body', c, [.13 * s, .05, .37], [.062, .05, .1], null, .03); b.e('body', c, [.27 * s, .28, -.22], [.14, .24, .27], null, .06); b.e('body', c, [.27 * s, .055, .0], [.075, .055, .22], null, .04);
      });
      b.whisk('head', [.09, .93, .45], '#9b948d', .24); b.line('head', [[-.05, .885, .47], [0, .905, .49], [.05, .885, .47]], .005, '#a5696f');
    },
    idle(B, t) { const w = Math.max(0, sin(t * 1.3)) ** 6; B.earL1.rotation.z = -w * .3; B.earR0.rotation.z = Math.max(0, sin(t * .9 + 2)) ** 6 * .25; B.head.rotation.y = sin(t * .7) * .15; },
    feat(B, k, t) { const f = .5 + .5 * sin(t * 2.4); for (const [n, s] of [['L', 1], ['R', -1]]) { for (let i = 0; i < 3; i++) { B['ear' + n + i].rotation.z = -s * k * [.12, .25, .3][i] * f; B['ear' + n + i].rotation.x = k * .08 * f; } B['ear' + n + 1].position.multiplyScalar(1 + k * .14 * (1 - f)); B['ear' + n + 2].position.multiplyScalar(1 + k * .14 * (1 - f)); } B.body.position.y += k * .05 * Math.abs(sin(t * 4.8)); },
  },
  turtle: {
    yaw: -.85, n: 140, fur: .25, fs: 26, up: .22, focus: { b: 'body', p: [0, .62, -.08], r: .72, z: 1.05 },
    skin: `{ float sh = smoothstep(.40, .43, r.y) * step(length(vec2(r.x / .76, (r.z + .08) / .84)), 1.02) * step(diffuseColor.g, .45); vec3 d = normalize(vec3(r.x / .66, (r.y - .38) / .5, (r.z + .08) / .76)); vec2 q = vec2(d.x, d.z) * 1.9 / (1. + d.y * .75) * 1.75; vec2 s = vec2(1., 1.7320508), a = mod(q, s) - s * .5, b = mod(q - s * .5, s) - s * .5; vec2 g = dot(a, a) < dot(b, b) ? a : b; float e = .5 - max(dot(abs(g), normalize(s)), abs(g.x)); vec3 sc = mix(${L3('#a8763a')}, ${L3('#6d4a22')}, smoothstep(.14, .3, e + (ns(r * 14.) - .5) * .06)); sc = mix(${L3('#3f2b17')}, sc, smoothstep(.025, .06, e)); c = mix(c, sc * (diffuseColor.r * 1.6 + .55), sh); float ht = (1. - sh) * step(diffuseColor.r, diffuseColor.g); c *= 1. - ht * .3 * smoothstep(.5, .7, ns(r * 17.)); c = mix(c, ${L3('#e8d49a')} * (diffuseColor.r * 1.6 + .55), (1. - smoothstep(.25, .3, r.y)) * step(length(vec2(r.x / .7, (r.z + .08) / .8)), .86)); }`,
    make(b) {
      const c = '#8dbb57', s0 = '#8a5f2f', l = '#efdfa6';
      b.bone('body', 'root', [0, .3, 0]); b.e('body', s0, [0, .4, -.08], [.62, .47, .72], null, .02); b.e('body', '#c79a55', [0, .36, -.08], [.72, .1, .81], null, .05); b.e('body', l, [0, .3, -.06], [.57, .13, .67], null, .03);
      b.bone('neck', 'body', [0, .36, .5]); b.p('neck', c, [0, .36, .4], [0, .5, .86], .125, .115, .04); b.bone('head', 'neck', [0, .5, .88]); b.e('head', c, [0, .6, .98], [.17, .155, .2], null, .07); b.e('head', '#a5cd6c', [0, .55, 1.08], [.12, .085, .11], null, .05);
      b.sym((s, n) => { b.eye('head', [.115 * s, .665, 1.1], .038); b.dot('head', [.025 * s, .6, 1.22], .009, '#48612b'); [[.5, .42, .5], [.5, -.5, -.5]].forEach((q, i) => { const m = 'leg' + i + n; b.bone(m, 'body', [q[0] * s, .3, q[1]]); b.p(m, c, [.42 * s, .3, q[1] * .9], [.68 * s, .1, q[1] * 1.18], .12, .105, .04); b.e(m, c, [.71 * s, .07, q[1] * 1.22], [.11, .07, .12], null, .04); for (let j = -1; j <= 1; j++) b.dot(m, [(.75 + .035 * (1 - Math.abs(j))) * s, .05, q[1] * 1.22 + .05 * j + (i ? 0 : .08)], .022, '#f6efd0'); }); });
      b.line('head', [[-.095, .535, 1.12], [0, .515, 1.2], [.095, .535, 1.12]], .006, '#4a6530'); b.p('body', c, [0, .27, -.8], [0, .2, -.98], .05, .015, .03);
    },
    idle(B, t) { B.neck.rotation.y = sin(t * .7) * .22; B.head.rotation.x = sin(t * 1.1) * .06; },
    feat(B, k, t) { const q = clamp(1.4 * sin(t * 1.5 - .5) + .3) * k; B.neck.position.z -= .5 * q; B.neck.rotation.y *= 1 - q; B.neck.rotation.x = .2 * q; for (const n of ['L', 'R']) for (const i of [0, 1]) { const g = B['leg' + i + n]; g.position.x *= 1 - .5 * q; g.position.z *= 1 - .22 * q; g.position.y += .05 * q; } B.body.position.y -= .06 * q; },
  },
  hedgehog: {
    yaw: -.8, n: 130, fur: .6, up: .14, tail: [[0, 1.08, -.1], [0, .5, -.88]], focus: { b: 'body', p: [0, .66, -.18], r: .66, z: 1.05 },
    make(b) {
      const c = '#7a5638', f = '#efd7b4';
      b.bone('body', 'root', [0, .4, 0]); b.e('body', c, [0, .5, -.12], [.44, .4, .55]); b.e('body', f, [0, .3, .02], [.36, .22, .5], null, .05);
      b.bone('head', 'body', [0, .42, .34]); b.e('head', f, [0, .46, .42], [.27, .25, .24], null, .07); b.p('head', f, [0, .43, .52], [0, .39, .84], .17, .055, .1); b.dot('head', [0, .4, .92], .055, '#2a1f1b', [1, .9, .9], .15);
      b.sym((s, n) => { b.e('head', '#c79c70', [.23 * s, .63, .38], [.085, .09, .04], [0, .4 * s, 0], .03); b.eye('head', [.13 * s, .52, .64], .044); [.3, -.4].forEach((z, i) => { const m = 'leg' + i + n; b.bone(m, 'body', [.22 * s, .22, z]); b.p(m, f, [.22 * s, .22, z], [.24 * s, .07, z + .03], .085, .06, .05); b.e(m, '#d9b183', [.24 * s, .045, z + .07], [.062, .045, .095], null, .03); }); });
      b.line('head', [[-.07, .335, .72], [0, .32, .8], [.07, .335, .72]], .006, '#8a5a3f');
      // 刺：從背上長出來的一根一根
      b.late(B => { const N = 1500, g = new T.ConeGeometry(.0125, .22, 6); g.translate(0, .11, 0); const col = new Float32Array(g.attributes.position.count * 3), a = new T.Color('#4a3423'), l = new T.Color('#f2e2c2'), q = new T.Color(); for (let i = 0; i < col.length / 3; i++) { const y = g.attributes.position.getY(i) / .22; q.copy(a).lerp(l, clamp(y)); q.toArray(col, i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), N), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), n = new T.Vector3(), p = new T.Vector3(), sc = new T.Vector3(); let c = 0;
        for (let i = 0; i < N * 1.75 && c < N; i++) { const y = 1 - 2 * (i + .5) / (N * 1.75), r = Math.sqrt(1 - y * y), h = i * 2.39996, d = [cos(h) * r, y, sin(h) * r]; if (d[1] < -.22 || d[2] > .62 - d[1] * -.1) continue; p.set(d[0] * .42, .5 + d[1] * .38, -.12 + d[2] * .53); n.set(d[0] / .42, d[1] / .38, d[2] / .53).normalize(); n.add(new T.Vector3(sin(i * 7.1) * .16, .12, -.42 + cos(i * 3.7) * .14)).normalize(); Q.setFromUnitVectors(up, n); const s = .82 + .3 * ((i * .618) % 1); sc.set(1, s, 1); M.compose(p.sub(B.body.p0), Q, sc); m.setMatrixAt(c++, M); } m.count = c; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; B.body.add(m); B.spines = m; });
    },
    idle(B, t) { B.head.rotation.y = sin(t * .8) * .16; B.head.rotation.x = Math.abs(sin(t * 3)) * .04; B.spines.scale.setScalar(1); },
    feat(B, k, t) { const q = .5 + .5 * sin(t * 3.4); B.spines.scale.setScalar(1 + k * (.07 + .13 * q)); B.head.rotation.x += k * .28 * q; B.head.position.z -= k * .06 * q; B.body.rotation.z = k * sin(t * 26) * .008; },
  },
  peacock: {
    yaw: -.4, n: 130, fur: .4, up: .08, tail: [[0, .4, -1.6], [0, 2, .33]], ext: [[-1.35, .5, -.3], [1.35, .5, -.3], [0, 2.2, -.3]], focus: { b: 'fan', p: [0, 1.12, -.25], r: 1.1, z: 1 },
    skin: `c *= .85 + .3 * smoothstep(.3, .7, ns(vec3(r.x * 40., r.y * 26., r.z * 40.))); c += ${L3('#1fb5a5')} * .22 * smoothstep(.55, .8, ns(r * 7.)) * step(diffuseColor.r, .1);`,
    make(b) {
      const c = '#1c56c9', d = '#2a8f86', l = '#8d8478';
      b.bone('body', 'root', [0, .7, 0]); b.e('body', c, [0, .78, .05], [.23, .25, .32], [-.3, 0, 0]); b.e('body', d, [0, .78, -.2], [.18, .17, .24], [-.2, 0, 0], .1); b.sym(s => b.e('body', '#a58a66', [.19 * s, .76, -.08], [.06, .16, .28], [-.25, 0, 0], .03));
      b.chain('neck', 'body', [[0, .9, .22], [0, 1.12, .3], [0, 1.34, .3], [0, 1.53, .33]], [.16, .105, .08, .07], c, .1); b.bone('head', 'neck2', [0, 1.55, .33]); b.e('head', c, [0, 1.62, .36], [.095, .1, .115], null, .06); b.p('head', '#d8cdb8', [0, 1.61, .45], [0, 1.575, .57], .032, .008, .015);
      b.sym((s, n) => { b.e('head', '#f4f4ef', [.068 * s, 1.645, .4], [.035, .014, .05], [0, .3 * s, 0], .006); b.e('head', '#f4f4ef', [.072 * s, 1.595, .39], [.028, .014, .04], [0, .3 * s, 0], .006); b.eye('head', [.085 * s, 1.622, .405], .022); b.p('root', l, [.1 * s, .6, .02], [.11 * s, .05, .02], .032, .022, .06); for (const x of [-.06, 0, .06]) b.p('root', l, [.11 * s, .035, .02], [(.11 + x) * s, .02, .16], .02, .012, .01); });
      for (let i = -2; i <= 2; i++) { const a = i * .22, g = new T.CylinderGeometry(.004, .004, .17, 5); g.translate(0, .085, 0); b.add('head', g, b.mat('#1b3f8f'), [0, 1.7, .33], [0, 0, a]); b.add('head', new T.SphereGeometry(.02, 12, 10), b.mat('#1fa79a', .4), [-sin(a) * .185, 1.7 + cos(a) * .185, .33]); }
      b.bone('fan', 'body', [0, .78, -.24]);
      b.late(B => {
        const cv = document.createElement('canvas'); cv.width = 160; cv.height = 640; const g = cv.getContext('2d'); g.lineCap = 'round';
        for (let i = 0; i < 230; i++) { const y = 630 - i * 2.2, w = 16 + 46 * Math.min(1, i / 120), t = i / 230; for (const s of [-1, 1]) { g.strokeStyle = ['#2f8f4e', '#3fa65b', '#59b46a', '#8a9a3c'][i % 4]; g.lineWidth = 2.6; g.beginPath(); g.moveTo(80, y); g.quadraticCurveTo(80 + s * w * .6, y - 12, 80 + s * w, y - 34 - 10 * t); g.stroke(); } }
        g.strokeStyle = '#d9d2a6'; g.lineWidth = 4; g.beginPath(); g.moveTo(80, 636); g.lineTo(80, 110); g.stroke();
        for (const [rx, ry, y, col] of [[76, 88, 92, '#3f9e58'], [66, 78, 94, '#b98a2f'], [54, 64, 97, '#e0b54a'], [45, 53, 101, '#23b7b2'], [30, 36, 109, '#1a3fae'], [17, 22, 116, '#101a4d']]) { g.fillStyle = col; g.beginPath(); g.ellipse(80, y, rx, ry, 0, 0, 7); g.fill(); }
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const m = new T.MeshStandardMaterial({ map: tx, side: T.DoubleSide, alphaTest: .4, roughness: .55, metalness: .1 }); B.F = [];
        for (const [n, L, z] of [[19, 1.42, -.05], [16, 1.16, -.02], [13, .9, .01], [9, .64, .04]]) for (let i = 0; i < n; i++) { const geo = new T.PlaneGeometry(L * .235, L, 2, 8); geo.translate(0, L / 2, 0); const p = geo.attributes.position; for (let q = 0; q < p.count; q++) { const y = p.getY(q) / L; p.setZ(q, -.1 * y * y + Math.abs(p.getX(q)) * -.12); } geo.computeVertexNormals(); const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.position.z = z + (i % 2) * .012; o.a = (i / (n - 1) * 2 - 1) * 1.68; B.fan.add(o); B.F.push(o); }
      });
    },
    idle(B, t, s) { B.head.rotation.y = sin(t * .8) * .35; B.neck0.rotation.x = s * .03; const q = .16; B.fan.rotation.x = -1.62; for (const f of B.F) f.rotation.z = f.a * q; },
    feat(B, k, t) { B.fan.rotation.x = mix(-1.62, -.12, k); const q = mix(.16, 1, k * k); for (const f of B.F) f.rotation.z = f.a * q + k * sin(t * 16 + f.a * 9) * .007; B.fan.rotation.z = k * sin(t * 1.4) * .04; B.head.rotation.y *= 1 - k; },
  },
  zebra: {
    yaw: -.95, n: 160, fur: .3, up: .1, focus: { b: 'body', p: [.1, 1.14, -.05], r: .62, z: 1.12 },
    skin: `{ float y = r.y, z = r.z, wl = smoothstep(1., .72, y), wn = smoothstep(.22, .55, z + (y - 1.3) * .45); float w = (ns(r * 5.) - .5) * 1.5; float f1 = z * 25. + y * 5. * sign(z) * -.6 + w, f3 = (y * .86 + z * .2) * 31. + w * .6, f2 = y * 38. + w * .5; float f = mix(mix(f1, f3, wn), f2, wl); float s = smoothstep(-.12, .16, sin(f)); float on = smoothstep(.45, .7, diffuseColor.r / max(.35, max(diffuseColor.r, .35))) * smoothstep(.13, .2, y); float bel = smoothstep(.86, .8, y) * step(abs(r.x), .12) * step(abs(z), .3); c = mix(c, ${L3('#1d1b20')} * (.5 + .5 * diffuseColor.r), (1. - s) * on * (1. - bel)); }`,
    make(b) {
      const w = '#f7f4ee', d = '#26232a';
      b.bone('body', 'root', [0, 1, 0]); b.e('body', w, [0, 1.12, 0], [.28, .29, .52]); b.e('body', w, [0, 1.16, .3], [.25, .29, .26]); b.e('body', w, [0, 1.17, -.36], [.27, .29, .27]);
      legs(b, w, d, .15, [.36, -.42], 1.02, .13, .068, .046, .07);
      b.chain('neck', 'body', [[0, 1.26, .42], [0, 1.52, .6], [0, 1.74, .74]], [.21, .165, .13], w, .12); b.bone('head', 'neck1', [0, 1.8, .78]); b.e('head', w, [0, 1.82, .84], [.125, .14, .16]); b.p('head', w, [0, 1.78, .92], [0, 1.6, 1.18], .115, .08, .08); b.e('head', d, [0, 1.565, 1.23], [.082, .075, .08], null, .05);
      b.sym((s, n) => { b.bone('ear' + n, 'head', [.07 * s, 1.93, .78]); b.p('ear' + n, w, [.075 * s, 1.93, .77], [.12 * s, 2.09, .75], .045, .014, .03, [1, 1, .6]); b.eye('head', [.12 * s, 1.83, .95], .034); b.dot('head', [.045 * s, 1.58, 1.3], .015, '#0f0d10'); });
      for (let i = 0; i < 11; i++) { const u = i / 10, y = 1.38 + u * .6, z = .3 + u * .37 + Math.max(0, u - .8) * .5; b.p(i < 5 ? 'neck0' : i < 9 ? 'neck1' : 'head', i % 2 ? d : w, [0, y, z + .04], [0, y + .1, z - .045], .045, .04, .02, [.55, 1, 1]); }
      b.chain('tail', 'body', [[0, 1.28, -.6], [0, 1.05, -.72], [0, .84, -.74]], [.038, .026, .022], w, .05); b.e('tail1', d, [0, .74, -.74], [.045, .13, .045], null, .03);
    },
    idle(B, t, s) { B.head.rotation.x = s * .04; B.head.rotation.y = sin(t * .6) * .22; B.tail0.rotation.z = sin(t * 2.4) * .35; B.earL.rotation.z = Math.max(0, sin(t * 2.2)) * -.3; },
    feat(B, k, t, a) { walk(B, t * 1.1, k * .32); B.body.position.y += k * Math.abs(sin(t * 4.4)) * .02; B.root.rotation.y = k * sin(t * .8) * .38; },
  },
  penguin: {
    yaw: -.4, n: 130, fur: .3, up: .08, ext: [[-1.4, 0, 0], [1.4, 1.55, 0]], focus: { b: 'body', p: [0, .8, 0], r: .86, z: 1 },
    make(b) {
      const k = '#2b313c', w = '#fbfbf8', o = '#f39a2b';
      b.bone('body', 'root', [0, .5, 0]); b.e('body', k, [0, .74, -.03], [.36, .58, .32]); b.e('body', w, [0, .7, .1], [.29, .49, .24], null, .015); b.e('body', '#fbdc8c', [0, 1.09, .16], [.17, .11, .14], null, .05); b.p('body', k, [0, .24, -.26], [0, .1, -.4], .1, .03, .08);
      b.bone('head', 'body', [0, 1.18, 0]); b.e('head', k, [0, 1.38, 0], [.235, .225, .23], null, .14); b.sym((s, n) => { b.e('head', '#fbc957', [.2 * s, 1.36, .02], [.06, .1, .09], null, .02); b.eye('head', [.1 * s, 1.43, .2], .036, { white: 1, pu: .66 });
        b.bone('wing' + n, 'body', [.31 * s, 1.03, 0]); b.p('wing' + n, k, [.31 * s, 1.02, -.01], [.47 * s, .55, .0], .1, .055, .06, [.45, 1, 1]); b.bone('foot' + n, 'body', [.15 * s, .18, .05]); b.p('foot' + n, o, [.15 * s, .26, .02], [.16 * s, .07, .08], .06, .05, .03); b.e('foot' + n, o, [.16 * s, .05, .16], [.105, .05, .17], [0, .2 * s, 0], .02); });
      b.p('head', o, [0, 1.36, .2], [0, 1.33, .37], .05, .014, .02);
      b.late(B => { const m = new T.MeshStandardMaterial({ color: '#4db4ec', transparent: true, opacity: 0, roughness: .1, depthWrite: false }), w = new T.Mesh(new T.CylinderGeometry(1.25, 1.25, 1.36, 64), m); w.position.y = .69; w.renderOrder = 5; B.root.add(w); const tm = new T.MeshStandardMaterial({ color: '#b9e6fb', transparent: true, opacity: 0, roughness: .1, depthWrite: false }), top = new T.Mesh(new T.CircleGeometry(1.25, 64), tm); top.rotation.x = -PI / 2; top.position.y = 1.375; top.renderOrder = 6; B.root.add(top); B.water = [w, top]; const bm = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .75, roughness: .05 }); B.bub = Array.from({ length: 14 }, (_, i) => { const o = new T.Mesh(new T.SphereGeometry(.022 + .016 * (i % 3), 12, 10), bm); o.visible = false; B.root.add(o); return o; }); });
    },
    idle(B, t, s) { B.body.rotation.z = sin(t * 1.5) * .05; B.wingL.rotation.z = .1 + Math.max(0, sin(t * 1.5)) * .2; B.wingR.rotation.z = -.1 - Math.max(0, -sin(t * 1.5)) * .2; B.head.rotation.y = sin(t * .7) * .3; },
    feat(B, k, t) { B.water[0].material.opacity = .3 * k; B.water[1].material.opacity = .45 * k; B.water.forEach(w => { w.visible = k > .01; }); B.bub.forEach((o, i) => { const u = (t * .45 + i * .137) % 1; o.visible = k > .6; o.position.set(sin(i * 4.1) * .5 + sin(t * 3 + i) * .03, .3 + u * 1.02, -.45 + cos(i * 2.7) * .35); });
      B.root.rotation.y = -k * .75; B.body.rotation.x = k * 1.42; B.body.rotation.z = mix(B.body.rotation.z, sin(t * 1.6) * .22, k); B.body.position.y += k * (.2 + sin(t * 1.6) * .06); B.body.position.z -= k * .28; const f = sin(t * 5.5); B.wingL.rotation.z = mix(B.wingL.rotation.z, .75 + f * .55, k); B.wingR.rotation.z = -B.wingL.rotation.z; B.head.rotation.x = -k * 1; B.head.rotation.y *= 1 - k; B.footL.rotation.x = k * (1.1 + .3 * f); B.footR.rotation.x = k * (1.1 - .3 * f); },
  },
  panda: {
    yaw: -.3, n: 140, fur: .75, up: .08, focus: { b: 'head', p: [0, 1.3, .36], r: .36, z: 1.4 },
    make(b) {
      const w = '#faf8f4', k = '#26252a';
      b.bone('body', 'root', [0, .3, 0]); b.e('body', w, [0, .54, -.05], [.46, .48, .4]); b.e('body', k, [0, .86, -.02], [.4, .21, .34], null, .03);
      b.bone('head', 'body', [0, 1, .02]); b.e('head', w, [0, 1.3, .06], [.4, .335, .33], null, .05); b.e('head', w, [0, 1.17, .34], [.16, .115, .12], null, .08); b.dot('head', [0, 1.225, .47], .05, '#1d1b1e', [1.15, .75, .7]);
      b.sym((s, n) => {
        b.bone('ear' + n, 'head', [.28 * s, 1.54, .02]); b.e('ear' + n, k, [.3 * s, 1.6, .0], [.125, .12, .07], null, .02); b.e('head', k, [.165 * s, 1.31, .345], [.085, .115, .07], [0, .4 * s, .5 * s], .012); b.eye('head', [.15 * s, 1.325, .42], .04);
        b.bone('arm' + n, 'body', [.32 * s, .88, .05]); b.p('arm' + n, k, [.33 * s, .86, .02], [.42 * s, .62, .22], .13, .11, .06); b.bone('fore' + n, 'arm' + n, [.42 * s, .62, .22]); b.p('fore' + n, k, [.42 * s, .62, .22], [.2 * s, .62, .46], .11, .1, .04);
        b.p('body', k, [.26 * s, .22, .1], [.36 * s, .17, .48], .17, .15, .05); b.e('body', k, [.37 * s, .22, .56], [.14, .18, .09], [-.2, 0, 0], .05); b.e('body', '#77727a', [.375 * s, .19, .635], [.07, .065, .03], [-.2, 0, 0], .01); for (const x of [-.06, 0, .06]) b.dot('body', [(.375 + x) * s, .325, .65], .024, '#77727a', [1, 1, .4], .7);
      });
      b.line('head', [[-.09, 1.15, .44], [-.045, 1.118, .46], [0, 1.135, .47], [.045, 1.118, .46], [.09, 1.15, .44]], .007, '#4a4246');
      const st = new T.CylinderGeometry(.028, .028, .8, 12); b.add('foreL', st, b.mat('#6fae45', .5), [.36, .74, .55], [.1, 0, -.42]); for (const [x, y, a] of [[.53, 1.12, .5], [.53, 1.1, -.9], [.47, .98, -1.5]]) b.add('foreL', new T.SphereGeometry(.1, 14, 10), b.mat('#4f9a3a', .6), [x - sin(a) * .08, y + cos(a) * .06, .59], [0, 0, a], [.24, 1, .1]);
    },
    idle(B, t, s) { B.head.rotation.z = sin(t * .9) * .07; B.head.rotation.y = sin(t * .6) * .16; B.foreL.rotation.x = -.06 - Math.max(0, sin(t * 1.4)) * .12; B.body.scale.y = 1 + s * .006; },
    feat(B, k, t) { B.head.rotation.z = k * sin(t * 1.6) * .17; B.head.rotation.y *= 1 - k; B.head.rotation.x = k * .05; B.earL.rotation.z = k * sin(t * 7) * .1; B.earR.rotation.z = -B.earL.rotation.z; },
  },
  hippo: {
    yaw: -.75, n: 150, fur: .22, fs: 24, rough: .55, up: .1, ext: [[0, 1.6, 1.2]], focus: { b: 'head', p: [0, .98, 1.12], r: .56, z: 1.08 },
    make(b) {
      const c = '#9a8b98', l = '#c9a7ab', pk = '#e88f98', h = [0, .82, .62], J = b.tilt(h, .7);
      b.bone('body', 'root', [0, .7, 0]); b.e('body', c, [0, .84, -.25], [.52, .49, .78]); b.e('body', c, [0, .88, .2], [.44, .44, .4]); b.e('body', l, [0, .6, -.2], [.4, .29, .62], null, .06);
      b.sym((s, n) => [.22, -.68].forEach((z, i) => { const q = 'leg' + i + n; b.bone(q, 'body', [.28 * s, .5, z]); b.p(q, c, [.28 * s, .5, z], [.29 * s, .12, z], .19, .145, .1); for (const x of [-.075, 0, .075]) b.dot(q, [(.29 + x) * s, .05, z + .2], .036, '#5e5260', [1, .8, .5], .6); }));
      b.bone('head', 'body', [0, .98, .45]); b.e('head', c, [0, 1.08, .6], [.33, .3, .34], null, .12); b.p('head', c, [0, 1.06, .75], [0, 1.02, 1.16], .25, .23, .12, [1.1, .72, 1]); b.sym(s => { b.e('head', c, [.17 * s, 1.13, 1.23], [.15, .12, .17], null, .07); b.dot('head', [.15 * s, 1.26, 1.25], .032, '#4a3c49', [1, .8, .5], .6); });
      b.e('head', pk, [0, .925, 1.05], [.23, .05, .28], null, .02);
      b.bone('jaw', 'head', h); b.p('jaw', c, J([0, .76, .7]), J([0, .76, 1.12]), .2, .2, .05, [1.25, .62, 1]); b.e('jaw', pk, J([0, .84, 1]), [.21, .05, .27], [.7, 0, 0], .02); b.e('jaw', '#f3a6ad', J([0, .875, .98]), [.12, .045, .22], [.7, 0, 0], .015);
      b.sym((s, n) => { const g = new T.CapsuleGeometry(.036, .09, 6, 14); b.add('jaw', g, b.mat('#fdf6e2', .35), J([.17 * s, .91, 1.2]), [.7, 0, 0]); b.add('jaw', new T.CapsuleGeometry(.026, .045, 6, 12), b.mat('#fdf6e2', .35), J([.06 * s, .89, 1.25]), [.7, 0, 0]); b.add('head', new T.CapsuleGeometry(.028, .05, 6, 12), b.mat('#fdf6e2', .35), [.14 * s, .885, 1.24]);
        b.e('head', c, [.2 * s, 1.34, .66], [.09, .085, .09], null, .06); b.eye('head', [.235 * s, 1.36, .73], .042, { dir: [.7 * s, .15, .7] }); b.bone('ear' + n, 'head', [.22 * s, 1.26, .43]); b.e('ear' + n, c, [.255 * s, 1.325, .43], [.075, .075, .035], [0, .3 * s, 0], .03); b.e('ear' + n, l, [.26 * s, 1.325, .455], [.045, .045, .02], [0, .3 * s, 0], .006); });
      b.p('body', c, [0, .95, -.98], [0, .75, -1.06], .05, .025, .04);
    },
    idle(B, t, s) { B.jaw.rotation.x = -.71 + Math.max(0, s) * .03; B.earL.rotation.z = Math.max(0, sin(t * 3)) * .3; B.earR.rotation.z = -Math.max(0, sin(t * 3 + 1)) * .3; B.head.rotation.y = sin(t * .6) * .12; },
    feat(B, k, t) { const q = k * clamp(.62 + .7 * sin(t * 2 - .3)); B.jaw.rotation.x = mix(-.71, .12, q); B.head.rotation.x = -.42 * q; B.head.rotation.y *= 1 - k; },
  },
  frog: {
    yaw: -.35, n: 150, fur: .16, fs: 22, rough: .38, up: .16, focus: { b: 'body', p: [0, .5, .3], r: .47, z: 1.08 },
    skin: `{ float g = step(diffuseColor.r * 1.25, diffuseColor.g); float s = smoothstep(.56, .62, ns(r * 8.5 + 3.)) * smoothstep(.45, .6, r.y); c = mix(c, ${L3('#3d8a34')} * (diffuseColor.g + .3), s * g * .85); }`,
    make(b) {
      const c = '#6cbf4b', l = '#f1f3c4', pk = '#ef8f98', h = [0, .5, -.02], J = b.tilt(h, .55);
      b.bone('body', 'root', [0, .3, 0]); b.e('body', c, [0, .4, -.25], [.44, .33, .46]); b.e('body', l, [0, .3, .0], [.36, .24, .34], null, .06);
      b.bone('head', 'body', [0, .52, -.05]); b.e('head', c, [0, .63, .12], [.47, .19, .4], null, .1); b.e('head', pk, [0, .515, .2], [.38, .05, .28], null, .015);
      b.sym((s, n) => { b.e('head', c, [.27 * s, .82, .14], [.15, .15, .15], null, .07); b.eye('head', [.29 * s, .86, .22], .115, { white: 1, iris: '#f0b429', pu: .55, dir: [.32 * s, .1, 1], in: .45 }); b.dot('head', [.06 * s, .72, .5], .014, '#2f5f28'); });
      b.bone('jaw', 'head', h); b.e('jaw', l, J([0, .42, .13]), [.44, .11, .37], [.55, 0, 0], .04); b.e('jaw', pk, J([0, .485, .15]), [.36, .05, .28], [.55, 0, 0], .015);
      b.sym((s, n) => {
        b.bone('arm' + n, 'body', [.3 * s, .36, .1]); b.p('arm' + n, c, [.33 * s, .36, .05], [.44 * s, .2, .22], .085, .065, .06); b.p('arm' + n, c, [.44 * s, .2, .22], [.38 * s, .06, .38], .06, .045, .03); for (const a of [-.5, 0, .5]) { b.p('arm' + n, c, [.38 * s, .045, .38], [(.38 + sin(a) * .13) * s, .03, .38 + cos(a) * .13], .026, .02, .015); b.e('arm' + n, c, [(.38 + sin(a) * .14) * s, .032, .38 + cos(a) * .14], [.034, .028, .034], null, .01); }
        b.p('body', c, [.36 * s, .28, -.42], [.6 * s, .3, -.06], .17, .11, .08); b.p('body', c, [.6 * s, .3, -.06], [.56 * s, .07, -.38], .09, .055, .03); for (const a of [-.1, .35, .8]) { b.p('body', c, [.56 * s, .05, -.36], [(.6 + sin(a) * .24) * s, .03, -.36 + cos(a) * .3], .038, .02, .02); b.e('body', c, [(.6 + sin(a) * .25) * s, .032, -.36 + cos(a) * .31], [.036, .028, .036], null, .01); }
      });
      b.bone('tongue', 'jaw', J([0, .5, 0])); b.late(B => { const g = new T.CapsuleGeometry(.075, .3, 8, 18); g.rotateX(PI / 2); g.translate(0, 0, .2); g.scale(1, .45, 1); const o = new T.Mesh(g, b.mat('#e85f70', .35)); o.rotation.x = .55; o.castShadow = true; B.tongue.add(o); });
    },
    idle(B, t, s) { B.jaw.rotation.x = -.6; B.tongue.scale.setScalar(.5); B.body.scale.y = 1 + sin(t * 4) * .008; B.head.rotation.y = sin(t * .7) * .1; },
    feat(B, k, t) { const q = k * clamp(.6 + .8 * sin(t * 2.2 - .2)), f = k * clamp(sin(t * 2.2 - .5) * 6 - 4.6); B.jaw.rotation.x = mix(-.6, .1, q); B.head.rotation.x = -.34 * q; B.tongue.scale.set(mix(.5, 1, q), mix(.5, 1, q), mix(.5, 1, q) + f * 1.1); B.tongue.rotation.x = -.4 * f; B.head.rotation.y *= 1 - k; },
  },
  crocodile: {
    yaw: -.72, n: 190, fur: .2, fs: 26, rough: .6, up: .2, ext: [[0, .95, 1.4]], focus: { b: 'head', p: [0, .5, 1.12], r: .56, z: 1.02 },
    skin: `{ float g = step(diffuseColor.r, diffuseColor.g) * smoothstep(.2, .34, r.y); vec2 q = vec2(r.x * 13., r.z * 11.); vec2 f = abs(fract(q) - .5); float e = smoothstep(.36, .48, max(f.x, f.y)); c *= 1. - e * .38 * g; c *= 1. - .3 * g * smoothstep(.5, .7, ns(r * 5.)); }`,
    make(b) {
      const c = '#6f9a4c', l = '#e6e2ae', pk = '#ea9a95', h = [0, .36, .56], J = b.tilt(h, .5);
      b.bone('body', 'root', [0, .3, 0]); b.e('body', c, [0, .37, -.25], [.36, .23, .68]); b.e('body', l, [0, .26, -.2], [.29, .16, .62], null, .05); b.e('body', c, [0, .4, .3], [.27, .2, .32]);
      b.bone('head', 'body', [0, .42, .45]); b.e('head', c, [0, .46, .6], [.25, .17, .26], null, .08); b.p('head', c, [0, .45, .7], [0, .42, 1.5], .19, .115, .07, [1, .62, 1]); b.e('head', c, [0, .47, 1.54], [.125, .085, .11], null, .06); b.p('head', pk, [0, .355, .7], [0, .35, 1.5], .14, .085, .012, [1, .3, 1]);
      b.sym((s, n) => { b.e('head', c, [.13 * s, .62, .62], [.085, .085, .1], null, .05); b.eye('head', [.165 * s, .645, .66], .05, { white: 1, iris: '#f2c12e', pu: .62, slit: .4, dir: [.75 * s, .12, .6] }); b.dot('head', [.045 * s, .56, 1.56], .02, '#2f4422'); });
      b.bone('jaw', 'head', h); b.p('jaw', l, J([0, .27, .66]), J([0, .28, 1.46]), .175, .105, .04, [1, .5, 1]); b.p('jaw', pk, J([0, .335, .68]), J([0, .325, 1.42]), .135, .075, .012, [1, .3, 1]);
      const tg = new T.ConeGeometry(.02, .085, 8); b.sym(s => { for (let i = 0; i < 9; i++) { const u = i / 8, z = .8 + u * .72, x = mix(.165, .09, u) * s; b.add('head', tg, b.mat('#fffdf0', .3), [x, .335, z], [PI, 0, 0], 1 + .35 * (i % 3 === 1)); if (i < 8) b.add('jaw', tg, b.mat('#fffdf0', .3), J([x * .92, .37, z + .03]), [.5, 0, 0], 1 + .3 * (i % 3 === 2)); } });
      b.chain('tail', 'body', [[0, .37, -.8], [-.03, .33, -1.12], [-.14, .28, -1.42], [-.34, .23, -1.66], [-.6, .18, -1.8], [-.88, .13, -1.82]], [.24, .185, .14, .1, .065, .025], c, .1, [.9, 1, 1], 10);
      for (const [y, z] of [[.6, .35], [.62, .15], [.63, -.05], [.63, -.25], [.62, -.45], [.6, -.65]]) b.sym(s => b.p('body', c, [.09 * s, y - .05, z + .04], [.09 * s, y + .025, z - .05], .05, .012, .025, [.6, 1, 1]));
      for (let i = 0; i < 9; i++) { const u = i / 9, T1 = [[0, .59, -.82], [-.01, .54, -1], [-.05, .49, -1.17], [-.11, .44, -1.33], [-.19, .39, -1.47], [-.3, .345, -1.6], [-.43, .3, -1.7], [-.57, .26, -1.77], [-.72, .215, -1.8]][i]; b.p('tail' + i, c, [T1[0], T1[1] - .05, T1[2] + .03], [T1[0], T1[1] + .035, T1[2] - .04], .045 - u * .018, .01, .02, [.6, 1, 1]); }
      b.sym((s, n) => [.28, -.62].forEach((z, i) => { const q = 'leg' + i + n; b.bone(q, 'body', [.28 * s, .34, z]); b.p(q, c, [.28 * s, .34, z], [.5 * s, .24, z - .02], .12, .09, .06); b.p(q, c, [.5 * s, .24, z - .02], [.52 * s, .06, z + .06], .08, .055, .03); for (const a of [-.45, 0, .45]) b.p(q, c, [.53 * s, .045, z + .08], [(.55 + sin(a) * .13) * s, .025, z + .08 + cos(a) * .14], .03, .014, .015); }));
    },
    idle(B, t, s) { B.jaw.rotation.x = -.46; for (let i = 1; i < 10; i++) B['tail' + i].rotation.y = sin(t * 1.1 - i * .3) * .035; B.head.rotation.y = sin(t * .6) * .1; },
    feat(B, k, t) { const u = (t * .62) % 1, q = k * (u < .62 ? clamp(u * 3) : clamp(1 - (u - .62) * 14)); B.jaw.rotation.x = mix(-.46, .08, q); B.head.rotation.x = -.38 * q; for (let i = 1; i < 10; i++) B['tail' + i].rotation.y += k * sin(t * 3 - i * .4) * .05; },
  },
  magpie: {
    yaw: -1.02, n: 140, fur: .35, up: .1, tail: [[0, .2, -1.74], [0, 1.5, .4]], focus: { b: 'tail', p: [0, .47, -1.2], r: .68, z: 1.0 },
    skin: `{ float bl = step(diffuseColor.r * 1.6, diffuseColor.b); vec3 q = vec3(atan(r.x, r.y - .7) * 7., r.z * 13. - r.y * 4., 0.); float rw = floor(q.y); vec2 f = vec2(fract(q.x + mod(rw, 2.) * .5) - .5, fract(q.y)); c *= 1. - .22 * bl * smoothstep(.28, .45, length(vec2(f.x, (f.y - .65) * .8))); }`,
    make(b) {
      const u = '#2f6fd0', k = '#1c1d24', l = '#a9bfe0', rd = '#e23a2c';
      b.bone('body', 'root', [0, .75, 0]); b.e('body', u, [0, .86, -.05], [.205, .215, .36], [-.42, 0, 0]); b.e('body', l, [0, .79, .03], [.165, .18, .29], [-.42, 0, 0], .03); b.e('body', u, [0, .8, -.32], [.13, .11, .2], [-.3, 0, 0], .08);
      b.bone('head', 'body', [0, 1.06, .18]); b.e('body', k, [0, 1.03, .19], [.175, .18, .16], [-.5, 0, 0], .03); b.e('head', k, [0, 1.25, .29], [.16, .155, .175], null, .09); b.p('head', rd, [0, 1.245, .43], [0, 1.2, .67], .052, .014, .012, [.8, 1, 1]);
      b.sym((s, n) => {
        b.eye('head', [.12 * s, 1.29, .38], .034, { white: 1, iris: '#ffd23c', pu: .55 }); b.bone('wing' + n, 'body', [.17 * s, 1, .06]); b.e('wing' + n, '#2a62c2', [.2 * s, .86, -.12], [.05, .15, .36], [-.42, .08 * s, 0], .03); b.e('wing' + n, '#1f4a9c', [.185 * s, .745, -.37], [.03, .055, .24], [-.42, .1 * s, 0], .02);
        b.p('root', rd, [.075 * s, .68, -.02], [.085 * s, .42, .03], .03, .021, .03); for (const x of [-.04, 0, .04]) b.p('root', rd, [.085 * s, .4, .03], [(.085 + x) * s, .375, .14], .021, .016, .01); b.p('root', rd, [.085 * s, .4, .03], [.085 * s, .37, -.06], .02, .015, .01);
      });
      const br = new T.CylinderGeometry(.055, .07, 1.25, 16); br.rotateZ(PI / 2); b.add('root', br, b.mat('#8a6a4a', .95), [0, .31, .04], [0, .12, .04]); for (const [x, a] of [[-.42, .6], [.45, -.5], [.52, .4]]) b.add('root', new T.SphereGeometry(.12, 14, 10), b.mat('#6aa84f', .6), [x, .4, .08], [0, 0, a], [.42, 1, .14]);
      b.bone('tail', 'body', [0, .84, -.36]);
      b.late(B => { B.TF = []; const feather = (L, long) => { const cv = document.createElement('canvas'); cv.width = 96; cv.height = 768; const g = cv.getContext('2d'), P = new Path2D(); P.moveTo(34, 0); P.lineTo(62, 0); P.bezierCurveTo(88, 180, 90, 560, 84, 690); P.quadraticCurveTo(74, 766, 48, 766); P.quadraticCurveTo(22, 766, 12, 690); P.bezierCurveTo(6, 560, 8, 180, 34, 0); g.clip(P); const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, '#2a62c2'); gr.addColorStop(1, '#4a8be6'); g.fillStyle = gr; g.fillRect(0, 0, 96, 768); g.strokeStyle = 'rgba(10,30,90,.22)'; g.lineWidth = 2; for (let y = -40; y < 768; y += 7) { g.beginPath(); g.moveTo(48, y); g.lineTo(0, y + 34); g.moveTo(48, y); g.lineTo(96, y + 34); g.stroke(); } if (!long) { g.fillStyle = '#17181f'; g.fillRect(0, 768 - 150, 96, 76); } g.fillStyle = '#ffffff'; g.fillRect(0, 768 - (long ? 92 : 78), 96, 92); g.strokeStyle = '#173a80'; g.lineWidth = 4; g.beginPath(); g.moveTo(48, 0); g.lineTo(48, 700); g.stroke(); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, alphaTest: .4, roughness: .5 }); };
        const m1 = feather(1, true), m2 = feather(1, false); [[1.62, 0, m1], [1.54, .4, m1], [1.2, .9, m2], [.92, 1.5, m2], [.66, 2.1, m2]].forEach(([L, a, m], i) => { for (const s of i ? [-1, 1] : [1]) { const g = new T.PlaneGeometry(.17, L, 2, 14); g.translate(0, L / 2, 0); const p = g.attributes.position; for (let q = 0; q < p.count; q++) { const y = p.getY(q) / L; p.setZ(q, .11 * y * y - Math.abs(p.getX(q)) * .25); } g.computeVertexNormals(); const o = new T.Mesh(g, m); o.rotation.order = 'YXZ'; o.position.y = -i * .009; o.rotation.x = -1.98; o.a = a * s; o.castShadow = o.receiveShadow = true; B.tail.add(o); B.TF.push(o); } }); });
    },
    idle(B, t, s) { B.head.rotation.y = sin(t * .9) * .4; B.head.rotation.z = sin(t * 1.3) * .06; B.tail.rotation.x = Math.max(0, sin(t * 2)) * -.05; B.tail.rotation.z = -.95; for (const f of B.TF) f.rotation.y = f.a * .045; },
    feat(B, k, t) { B.tail.rotation.x = -k * .16 * (.5 + .5 * sin(t * 3)); B.tail.rotation.y = k * sin(t * 1.5) * .12; for (const f of B.TF) f.rotation.y = f.a * mix(.045, .15 + .03 * sin(t * 3), k); B.wingL.rotation.z = k * .16; B.wingR.rotation.z = -k * .16; B.head.rotation.y = mix(B.head.rotation.y, .75, k); },
  },
};
