// Class 10 Physics (NCERT): light, the human eye, electricity, magnetic effects of current.
import * as THREE from 'three';
import { createModel, organicMat, M, glow, glass, sphere, cyl, V, TAU, clamp, smooth, mulberry, tubeAlong } from '../kit.js';
import { label, wideLabel, swarm, place, metal, plastic, arrow, setArrow } from './scikit.js';

/* ---------- shared 2D ray helpers (rays drawn in the z = 0 plane) ---------- */
function segs(group, pts, color, r = 0.022, k = 2.2, dashed = false) {
  const mat = glow(color, k, dashed ? { transparent: true, opacity: 0.55 } : {});
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (!dashed) { group.add(cyl(a, b, r, mat, 6)); continue; }
    const n = Math.max(1, Math.floor(a.distanceTo(b) / 0.18));
    for (let j = 0; j < n; j += 2) group.add(cyl(a.clone().lerp(b, j / n), a.clone().lerp(b, Math.min(1, (j + 1) / n)), r * 0.8, mat, 6));
  }
}
function arrowObj(h, color) { const g = new THREE.Group(); g.add(cyl(V(0, 0, 0), V(0, 0.82, 0), 0.05, color)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 16), color); c.position.y = 0.92; g.add(c); g.scale.y = h; return g; }
function lensMesh(convex, R = 1.7, mat) {
  const pts = []; const N = 24;
  for (let i = 0; i <= N; i++) { const y = (i / N) * R, t = convex ? 0.36 * (1 - (y * y) / (R * R)) + 0.02 : 0.06 + 0.3 * ((y * y) / (R * R)); pts.push(new THREE.Vector2(t, y)); }
  for (let i = N; i >= 0; i--) { const y = (i / N) * R, t = convex ? 0.36 * (1 - (y * y) / (R * R)) + 0.02 : 0.06 + 0.3 * ((y * y) / (R * R)); pts.push(new THREE.Vector2(-t, -y)); }
  // build as an extruded 2D outline + revolve: use a Lathe of the half profile around the x-axis
  const prof = []; for (let i = 0; i <= N; i++) { const y = (i / N) * R, t = convex ? 0.36 * (1 - (y * y) / (R * R)) + 0.02 : 0.04 + 0.16 * ((y * y) / (R * R)); prof.push(new THREE.Vector2(y, -t)); }
  for (let i = N; i >= 0; i--) { const y = (i / N) * R, t = convex ? 0.36 * (1 - (y * y) / (R * R)) + 0.02 : 0.04 + 0.16 * ((y * y) / (R * R)); prof.push(new THREE.Vector2(y, t)); }
  const g = new THREE.LatheGeometry(prof, 64); const mesh = new THREE.Mesh(g, mat); mesh.rotation.z = Math.PI / 2; return mesh;
}

/* ================= OPTICS BENCH: mirrors & lenses ================= */
export function opticsBench() {
  const m = createModel({ mode: 'convexLens', view: [0, 0.2, 1], zoom: 0.78, floor: false });
  const F = 1.5;
  const axis = new THREE.Group(); axis.add(cyl(V(-7, 0, 0), V(7, 0, 0), 0.01, glow(0x9fb6d8, 0.5)));
  const marks = new THREE.Group(); axis.add(marks);
  m.part('axis', 'Principal axis with F and 2F (C)', 'F = principal focus, 2F (or C = centre of curvature for mirrors) at twice the focal length. Focal length here = 15 cm (1 unit = 10 cm).', axis);
  const glassM = glass(0x9fd8ff, 0.35, { roughness: 0.05 }), mirM = metal(0xe8eef8, { roughness: 0.08 });
  const mkMirror = (concave) => { const R = 2 * F, pts = []; for (let i = 0; i <= 30; i++) { const y = -1.8 + (i / 30) * 3.6, x = concave ? -R + Math.sqrt(R * R - y * y) : R - Math.sqrt(R * R - y * y); pts.push(V(x, y, 0)); }
    const g = new THREE.Group(); const t = tubeAlong(pts, 0.06, mirM, { radial: 10 }); t.scale.z = 6; g.add(t); return g; };
  const cvM = mkMirror(true), cxM = mkMirror(false), cvL = lensMesh(true, 1.8, glassM), ccL = lensMesh(false, 1.8, glassM);
  m.part('cvM', 'Concave mirror (converging)', 'Reflecting surface curves inward, like the inside of a spoon. Used in torches, shaving mirrors, dentist mirrors and solar furnaces.', cvM, { mode: 'concaveMirror' });
  m.part('cxM', 'Convex mirror (diverging)', 'Curves outward. Always gives a virtual, erect, diminished image and a wide field of view: rear-view mirrors of vehicles.', cxM, { mode: 'convexMirror' });
  m.part('cvL', 'Convex lens (converging)', 'Thicker in the middle. Brings parallel rays to a real focus. Used in magnifying glasses, cameras, the eye and correcting hypermetropia.', cvL, { mode: 'convexLens' });
  m.part('ccL', 'Concave lens (diverging)', 'Thinner in the middle. Spreads rays out. Always gives a virtual, erect, diminished image. Used to correct myopia.', ccL, { mode: 'concaveLens' });
  const objM = glow(0x5ee6c8, 1.4), imgM = glow(0xffa24a, 1.6), imgVM = glow(0xffa24a, 1.2, { transparent: true, opacity: 0.45 });
  const obj = arrowObj(1, objM); m.part('obj', 'Object', 'Move it with the "Object distance" slider.', obj);
  const img = arrowObj(1, imgM); m.part('img', 'Image', 'Solid orange = real image (can be caught on a screen). Faded = virtual image (seen only by looking into the mirror or lens).', img);
  const rays = new THREE.Group(); m.add(rays); rays.userData.noFit = true;
  m.param({ id: 'mode', label: 'Optical element', type: 'buttons', value: 'convexLens', options: [['concaveMirror', 'Concave mirror'], ['convexMirror', 'Convex mirror'], ['convexLens', 'Convex lens'], ['concaveLens', 'Concave lens']] });
  m.param({ id: 'd', label: 'Object distance |u|', type: 'range', min: 0.6, max: 6, step: 0.05, value: 4, unit: ' units' });
  let key = '', S = {};
  const solve = (mode, d) => {
    const mirror = mode.includes('Mirror'), f = mode === 'concaveMirror' ? -F : mode === 'convexMirror' ? F : mode === 'convexLens' ? F : -F, u = -d;
    const inv = mirror ? 1 / f - 1 / u : 1 / f + 1 / u; const v = Math.abs(inv) < 1e-3 ? Infinity : 1 / inv; const mag = !isFinite(v) ? Infinity : mirror ? -v / u : v / u;
    const real = isFinite(v) && (mirror ? v < 0 : v > 0); return { mirror, f, u, v, mag, real };
  };
  m.update = (P) => {
    const mode = P.mode || m.mode, k = mode + P.d.toFixed(2); if (k === key) return; key = k;
    const s = (S = solve(mode, P.d)), h = 1;
    obj.position.set(-P.d, 0, 0);
    marks.clear(); [-2, -1, 1, 2].forEach((q) => { const x = q * F; marks.add(sphere(0.06, glow(0xffffff, 1.2), x, 0, 0, 10)); marks.add(label(Math.abs(q) === 1 ? 'F' : s.mirror ? 'C' : '2F', x, -0.32, 0, 0.26, '#9fb6d8')); });
    rays.clear();
    const top = V(-P.d, h, 0), I = isFinite(s.v) ? V(s.v, s.mag * h, 0) : null;
    img.visible = !!I && Math.abs(s.v) < 7.5 && Math.abs(s.mag) < 4.5;
    if (img.visible) { img.position.set(s.v, 0, 0); img.scale.y = s.mag; img.children.forEach((c) => (c.material = s.real ? imgM : imgVM)); }
    const hits = [h, 0, -0.6 * h], cols = [0xffe04a, 0xff5a8a, 0x5ab8ff];
    hits.forEach((yh, i) => {
      const surfX = s.mirror ? (mode === 'concaveMirror' ? -2 * F + Math.sqrt(4 * F * F - yh * yh) : 2 * F - Math.sqrt(4 * F * F - yh * yh)) : 0;
      const Pp = V(surfX, yh, 0); segs(rays, [top, Pp], cols[i]);
      let dir;
      if (!I) dir = s.mirror ? V(-P.d, -h, 0).normalize() : V(P.d, -h, 0).normalize();
      else dir = s.real ? I.clone().sub(Pp).normalize() : Pp.clone().sub(I).normalize();
      const L = 9; segs(rays, [Pp, Pp.clone().add(dir.clone().multiplyScalar(L))], cols[i]);
      if (I && !s.real && Math.abs(s.v) < 12) segs(rays, [Pp, I], cols[i], 0.018, 1.2, true);
    });
  };
  m.hud = (P) => {
    const s = S.f ? S : solve(P.mode || 'convexLens', P.d), cm = (x) => (x * 10).toFixed(1);
    if (!isFinite(s.v)) return { title: 'Image at infinity', lines: ['The object is at the principal focus F.', 'Refracted/reflected rays come out parallel.', s.mirror ? 'Mirror formula: 1/v + 1/u = 1/f' : 'Lens formula: 1/v − 1/u = 1/f'] };
    const nature = `${s.real ? 'Real, inverted' : 'Virtual, erect'}, ${Math.abs(s.mag) > 1.02 ? 'magnified' : Math.abs(s.mag) < 0.98 ? 'diminished' : 'same size'}`;
    return { title: nature, lines: [`u = ${cm(s.u)} cm · v = ${cm(s.v)} cm · f = ${cm(s.f)} cm`, `${s.mirror ? '1/v + 1/u = 1/f' : '1/v − 1/u = 1/f'} · m = ${s.mirror ? '−v/u' : 'v/u'} = ${s.mag.toFixed(2)}`, s.mirror ? 'New Cartesian sign convention: distances measured from the pole P.' : `Power P = 1/f = ${(100 / (s.f * 10)).toFixed(1)} D`] };
  };
  return m;
}

/* ================= REFRACTION: glass slab & prism dispersion ================= */
function refract(d, n, n1, n2) { // d incident unit, n surface normal pointing against d
  const r = n1 / n2, c = -n.dot(d), k = 1 - r * r * (1 - c * c); if (k < 0) return null; return d.clone().multiplyScalar(r).add(n.clone().multiplyScalar(r * c - Math.sqrt(k))).normalize();
}
function hitLine(p, d, a, b) { const e = b.clone().sub(a), den = d.x * e.y - d.y * e.x; if (Math.abs(den) < 1e-9) return null; const t = ((a.x - p.x) * e.y - (a.y - p.y) * e.x) / den, s = ((a.x - p.x) * d.y - (a.y - p.y) * d.x) / den; return t > 1e-4 && s >= 0 && s <= 1 ? p.clone().add(d.clone().multiplyScalar(t)) : null; }
export function refraction() {
  const m = createModel({ mode: 'slab', view: [0, 0.25, 1], zoom: 0.8, floor: false, refit: true });
  const gm = glass(0x9fd8ff, 0.22, { roughness: 0.03 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 2), gm); m.part('slab', 'Rectangular glass slab', 'Light bends TOWARDS the normal when it enters glass (slower, denser medium) and AWAY from the normal when it comes out. The emergent ray is parallel to the incident ray but shifted sideways (lateral displacement).', slab, { mode: 'slab' });
  const tri = new THREE.Shape(); const S = 3.2, hgt = (S * Math.sqrt(3)) / 2; tri.moveTo(-S / 2, -hgt / 3); tri.lineTo(S / 2, -hgt / 3); tri.lineTo(0, (2 * hgt) / 3); tri.lineTo(-S / 2, -hgt / 3);
  const pg = new THREE.ExtrudeGeometry(tri, { depth: 2, bevelEnabled: false }); pg.translate(0, 0, -1);
  const prism = new THREE.Mesh(pg, gm); m.part('prism', 'Glass prism (60°)', 'A prism bends light twice. Different colours bend by different amounts (violet most, red least), so white light splits into a spectrum: dispersion. Newton showed a second inverted prism recombines them.', prism, { mode: 'prism' });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4), M(0xf4f4f0, { roughness: 0.9 })); screen.position.set(5.2, -0.8, 0); m.part('screen', 'White screen', 'Shows the band of colours VIBGYOR. A rainbow is natural dispersion by raindrops.', screen, { mode: 'prism' });
  const src = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.7, 20), metal(0x3a404e)); m.part('src', 'Ray box (narrow beam)', 'Change the angle of incidence with the slider.', src);
  const rays = new THREE.Group(); m.add(rays); rays.userData.noFit = true;
  const norms = new THREE.Group(); m.add(norms); norms.userData.noFit = true;
  m.param({ id: 'mode', label: 'Experiment', type: 'buttons', value: 'slab', options: [['slab', 'Glass slab'], ['prism', 'Prism']] });
  m.param({ id: 'i', label: 'Angle of incidence i', type: 'range', min: 0, max: 75, step: 1, value: 40, unit: '°' });
  m.param({ id: 'n', label: 'Refractive index of glass', type: 'range', min: 1.33, max: 2.42, step: 0.01, value: 1.5 });
  let key = '', info = {};
  const SPEC = [['Red', 0xff3030, -0.02], ['Orange', 0xff8a20, -0.013], ['Yellow', 0xffe030, -0.006], ['Green', 0x40e060, 0], ['Blue', 0x3a8aff, 0.008], ['Indigo', 0x5a40ff, 0.016], ['Violet', 0xa040ff, 0.026]];
  m.update = (P) => {
    const mode = P.mode || m.mode, k = mode + P.i + '/' + P.n; if (k === key) return; key = k; rays.clear(); norms.clear();
    const ia = (P.i * Math.PI) / 180;
    if (mode === 'slab') {
      const A = V(-1.2, 0.6, 0), din = V(Math.cos(ia), -Math.sin(ia), 0), start = A.clone().sub(din.clone().multiplyScalar(3.5));
      src.position.copy(start); src.quaternion.setFromUnitVectors(V(0, 1, 0), din);
      const r1 = refract(din, V(-1, 0, 0), 1, P.n); const t = 2.4 / r1.x, B = A.clone().add(r1.clone().multiplyScalar(t)); const out = refract(r1, V(-1, 0, 0), P.n, 1);
      segs(rays, [start, A, B, B.clone().add(out.clone().multiplyScalar(4))], 0xff3a4a, 0.03, 2.4);
      segs(rays, [A, A.clone().add(din.clone().multiplyScalar(4.6))], 0xff3a4a, 0.02, 1, true);
      segs(norms, [V(-2.6, 0.6, 0), V(0.2, 0.6, 0)], 0xffffff, 0.012, 0.8, true); segs(norms, [V(-0.2, B.y, 0), V(2.6, B.y, 0)], 0xffffff, 0.012, 0.8, true);
      const rdeg = (Math.asin(Math.sin(ia) / P.n) * 180) / Math.PI, d = (2.4 * Math.sin(ia - (rdeg * Math.PI) / 180)) / Math.cos((rdeg * Math.PI) / 180);
      info = { title: `i = ${P.i}° → r = ${rdeg.toFixed(1)}° → e = ${P.i}°`, lines: [`Snell's law: sin i / sin r = n = ${P.n.toFixed(2)}`, `Lateral displacement ≈ ${(d * 10).toFixed(1)} mm for a 24 mm slab`, `Speed in glass = c/n = ${(3 / P.n).toFixed(2)} × 10⁸ m/s`] };
    } else {
      const L0 = V(-S / 2, -hgt / 3, 0), Tp = V(0, (2 * hgt) / 3, 0), R0 = V(S / 2, -hgt / 3, 0);
      const Pm = L0.clone().lerp(Tp, 0.45), nL = V(-Math.sqrt(3) / 2, 0.5, 0); // outward normal of left face
      const angN = Math.atan2(nL.y, nL.x), dirIn = V(Math.cos(angN + Math.PI + ia), Math.sin(angN + Math.PI + ia), 0).normalize();
      const start = Pm.clone().sub(dirIn.clone().multiplyScalar(4)); src.position.copy(start); src.quaternion.setFromUnitVectors(V(0, 1, 0), dirIn);
      segs(rays, [start, Pm], 0xffffff, 0.035, 2.6);
      segs(norms, [Pm.clone().add(nL.clone().multiplyScalar(1.2)), Pm.clone().sub(nL.clone().multiplyScalar(1.2))], 0xffffff, 0.012, 0.8, true);
      let dev = null;
      SPEC.forEach(([nm, col, dn], idx) => {
        const n = P.n + dn * 4; const r1 = refract(dirIn, nL, 1, n); if (!r1) return;
        const Q = hitLine(Pm, r1, Tp, R0); if (!Q) return; const nR = V(Math.sqrt(3) / 2, 0.5, 0); const out = refract(r1, nR.clone().negate(), n, 1);
        segs(rays, [Pm, Q], col, 0.016, 2); if (!out) return;
        const tS = (5.15 - Q.x) / out.x, E = Q.clone().add(out.clone().multiplyScalar(tS > 0 ? tS : 3)); segs(rays, [Q, E], col, 0.022, 2.6);
        if (idx === 3) dev = (Math.acos(clamp(dirIn.dot(out), -1, 1)) * 180) / Math.PI;
        rays.add(sphere(0.07, glow(col, 3), E.x, E.y, 0.06, 10));
      });
      info = { title: dev ? `Angle of deviation (green) ≈ ${dev.toFixed(1)}°` : 'Total internal reflection: no light comes out', lines: ['White light → VIBGYOR: violet bends most, red least.', 'Each colour has a slightly different speed in glass.', `Refractive index used: ${P.n.toFixed(2)} (crown glass ≈ 1.52, diamond 2.42)`] };
    }
  };
  m.hud = () => info;
  return m;
}

/* ================= HUMAN EYE: defects & correction ================= */
export function eyeDefects() {
  const m = createModel({ mode: 'normal', view: [0, 0.15, 1], zoom: 0.8, floor: false });
  const eyeG = new THREE.Group(); m.add(eyeG);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), glass(0xf6f2ee, 0.16, { roughness: 0.3 })); eyeG.add(ball);
  m.part('ball', 'Eyeball', 'About 2.3 cm across. In myopia the eyeball is too LONG; in hypermetropia it is too SHORT.', ball, { back: true });
  const retina = new THREE.Mesh(new THREE.SphereGeometry(0.98, 48, 32, Math.PI * 0.5, Math.PI, Math.PI * 0.15, Math.PI * 0.7), organicMat(0xd23d55, { side: THREE.DoubleSide, emissive: 0x400010, emissiveIntensity: 0.3 }));
  m.part('retina', 'Retina (screen)', 'Light-sensitive layer of rods and cones. A sharp image must fall exactly here.', retina); eyeG.add(retina);
  const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.55, 40, 20, 0, TAU, 0, 0.9), glass(0xbfe8ff, 0.35)); cornea.rotation.z = Math.PI / 2; cornea.position.x = -0.62;
  m.part('cornea', 'Cornea', 'Transparent front bulge. Most of the bending of light happens here.', cornea);
  const iris = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.62, 48), organicMat(0x5a8ad6, { side: THREE.DoubleSide })); iris.rotation.y = Math.PI / 2; iris.position.x = -0.6;
  m.part('iris', 'Iris & pupil', 'The iris controls the size of the pupil, and so how much light enters.', iris);
  const lens = lensMesh(true, 0.5, glass(0xffe8b0, 0.55)); lens.scale.set(1.3, 1, 1); lens.position.x = -0.42;
  m.part('lens', 'Eye lens + ciliary muscles', 'A flexible convex lens. Ciliary muscles change its curvature (accommodation) to focus near and far objects.', lens);
  const nerve = tubeAlong([V(0.95, 0, 0), V(1.5, -0.1, 0), V(2.1, -0.25, 0)], 0.15, organicMat(0xf2d8b0)); m.part('nerve', 'Optic nerve', 'Carries signals from the retina to the brain.', nerve);
  const corr = lensMesh(true, 0.75, glass(0x9fd8ff, 0.5)), corrC = lensMesh(false, 0.75, glass(0x9fd8ff, 0.5)); const corrG = new THREE.Group(); corrG.add(corr, corrC); corrG.position.x = -1.9;
  m.part('corr', 'Spectacle lens', 'Concave (diverging) lens for myopia; convex (converging) lens for hypermetropia.', corrG);
  const rays = new THREE.Group(); m.add(rays); rays.userData.noFit = true;
  const spot = sphere(0.08, glow(0xffffff, 3), 0, 0, 0, 12); m.add(spot);
  m.param({ id: 'mode', label: 'Eye', type: 'buttons', value: 'normal', options: [['normal', 'Normal'], ['myopia', 'Myopia'], ['hyper', 'Hypermetropia']] });
  m.param({ id: 'far', label: 'Looking at', type: 'buttons', value: 'far', options: [['far', 'Far object'], ['near', 'Near object (25 cm)']] });
  m.param({ id: 'fix', label: 'Wear correcting spectacles', type: 'toggle', value: false });
  // optical model in "eye units": lens at x = L0, retina distance R behind it
  const L0 = -0.42, CX = -1.9, OBJ = -4.2;
  const CFG = { normal: { R: 1.36, fmin: 0.95, fmax: 1.36, ball: 1 }, myopia: { R: 1.62, fmin: 0.95, fmax: 1.36, ball: 1.19 }, hyper: { R: 1.15, fmin: 1.05, fmax: 1.36, ball: 0.85 } };
  let key = '', res = {};
  m.update = (P, t) => {
    const mode = P.mode || m.mode, k = mode + P.far + P.fix; if (k === key) return; key = k; rays.clear();
    const c = CFG[mode]; ball.scale.set(c.ball, 1, 1); ball.position.x = (c.ball - 1) * 0.6; retina.scale.set(c.ball, 1, 1); retina.position.x = ball.position.x; nerve.position.x = (c.ball - 1) * 1.2;
    const dObj = P.far === 'far' ? Infinity : L0 - OBJ; // distance from eye lens
    // spectacle lens needed
    let fc = null; if (P.fix && mode !== 'normal') { const fe = mode === 'myopia' ? c.fmax : c.fmin, dp = 1 / (1 / fe - 1 / c.R), gap = L0 - CX, s = P.far === 'far' ? Infinity : CX - OBJ; fc = 1 / ((isFinite(s) ? 1 / s : 0) - 1 / (dp - gap)); }
    corrG.visible = fc !== null; corr.visible = fc !== null && fc > 0; corrC.visible = fc !== null && fc < 0;
    // trace rays (y, slope) paraxially
    const starts = P.far === 'far' ? [0.32, 0.12, -0.12, -0.32].map((y) => ({ x: -4.2, y, s: 0 })) : [0.32, 0.12, -0.12, -0.32].map((y) => ({ x: OBJ, y: 0, s: y / (L0 - OBJ) }));
    // virtual object distance seen by the eye lens
    let dEff = dObj; if (fc !== null) { const yy = 1, sl = P.far === 'far' ? 0 : yy / (CX - OBJ); const y2 = P.far === 'far' ? 1 : 0 + (CX - OBJ) * sl; const s2 = sl - y2 / fc; const yL = y2 + s2 * (L0 - CX); dEff = Math.abs(s2) < 1e-6 ? Infinity : -yL / s2 + 0; dEff = dEff > 0 ? dEff : Infinity; }
    const ideal = 1 / (1 / c.R + (isFinite(dEff) ? 1 / dEff : 0)), fe = clamp(ideal, c.fmin, c.fmax);
    const retX = L0 + c.R; let spread = 0;
    starts.forEach((r0) => {
      const pts = [V(r0.x, r0.y, 0)]; let x = r0.x, y = r0.y, s = r0.s;
      if (fc !== null) { y += s * (CX - x); x = CX; pts.push(V(x, y, 0)); s = s - y / fc; }
      y += s * (L0 - x); x = L0; pts.push(V(x, y, 0)); s = s - y / fe;
      y += s * (retX - x); x = retX; pts.push(V(x, y, 0)); spread = Math.max(spread, Math.abs(y));
      segs(rays, pts, 0xffe04a, 0.014, 2.4);
    });
    const focusX = L0 + 1 / (1 / fe - (isFinite(dEff) ? 1 / dEff : 0));
    spot.position.set(clamp(focusX, -1, 3), 0, 0.02);
    res = { mode, fe, spread, focusX, retX, fc };
  };
  m.hud = (P) => {
    const r = res; if (!r.mode) return null; const sharp = r.spread < 0.03;
    const where = Math.abs(r.focusX - r.retX) < 0.03 ? 'on the retina' : r.focusX < r.retX ? 'in FRONT of the retina' : 'BEHIND the retina';
    const lines = r.mode === 'myopia' ? ['Myopia (near-sightedness): far objects look blurred.', 'Causes: eyeball too long or eye lens too curved.', 'Correction: concave lens of suitable power (−D).'] : r.mode === 'hyper' ? ['Hypermetropia (far-sightedness): near objects look blurred.', 'Causes: eyeball too short or focal length too long.', 'Correction: convex lens of suitable power (+D).'] : ['Normal eye: near point 25 cm, far point infinity.', 'Ciliary muscles adjust the lens (accommodation).', 'Presbyopia in old age needs bifocal lenses.'];
    return { title: `${sharp ? 'Sharp image' : 'Blurred image'}: focus ${where}${r.fc ? ` · spectacle ${r.fc > 0 ? 'convex' : 'concave'}` : ''}`, lines };
  };
  return m;
}

/* ================= SERIES vs PARALLEL CIRCUITS ================= */
export function circuits() {
  const m = createModel({ mode: 'series', view: [0, 0.6, 1], zoom: 0.85, floor: true, refit: false });
  const wire = metal(0xd9a066, { roughness: 0.3 });
  const bat = new THREE.Group(); const cellB = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.4, 32), plastic(0x2a2f3a)); cellB.rotation.z = Math.PI / 2; bat.add(cellB);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.35, 32), plastic(0xd8a020)); cap.rotation.z = Math.PI / 2; cap.position.x = 0.55; bat.add(cap); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 16), metal(0xc9d2e3)); tip.rotation.z = Math.PI / 2; tip.position.x = 0.8; bat.add(tip);
  bat.position.set(0, 0.35, 1.8); bat.add(label('+', 0.95, 0.5, 0, 0.35, '#ff6a6a')); bat.add(label('−', -0.95, 0.5, 0, 0.35, '#6aa8ff'));
  m.part('bat', 'Battery (cell)', 'Provides the potential difference that pushes charges around the circuit. Electrons flow from − to +; conventional current is shown from + to −.', bat);
  const bulbs = [], glows = [];
  const mkBulb = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 20), metal(0xc9d2e3)); base.position.y = 0.2; g.add(base);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 24), M(0xfff1c0, { transparent: true, opacity: 0.55, emissive: 0xffc04a, emissiveIntensity: 0, roughness: 0.1 })); gl.position.y = 0.62; g.add(gl);
    const fil = cyl(V(-0.08, 0.55, 0), V(0.08, 0.68, 0), 0.012, glow(0xffa030, 0)); g.add(fil); bulbs.push(g); glows.push([gl, fil]); return g; };
  const bulbG = new THREE.Group(); [-1.6, 0, 1.6].forEach((x) => bulbG.add(mkBulb(x, -1.2)));
  m.part('bulbs', 'Bulbs (resistors)', 'Each bulb has resistance R. Brightness depends on the power P = I²R = V²/R it uses.', bulbG);
  const swG = new THREE.Group(); const lever = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.08), metal(0xc9d2e3)); lever.position.set(0.3, 0.1, 0); swG.add(lever); swG.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.4), plastic(0x3a404e))); swG.position.set(-2.6, 0.05, 1.8);
  m.part('sw', 'Switch (key)', 'Closing the switch completes the circuit so current can flow.', swG);
  const wires = new THREE.Group(); m.part('wires', 'Connecting wires', 'Copper wires with very low resistance.', wires);
  const ammeter = new THREE.Group(); const am = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 32), plastic(0xeef2f8)); ammeter.add(am); ammeter.add(label('A', 0, 0.3, 0, 0.32, '#1a1d24')); ammeter.position.set(2.6, 0.1, 1.8);
  m.part('amm', 'Ammeter (in series)', 'Measures the total current in amperes. Always connected in series.', ammeter);
  const NE = 90, el = swarm(NE, 0.05, glow(0x6ab8ff, 2), 8); m.group.add(el); el.userData.noFit = true;
  m.param({ id: 'mode', label: 'Connection', type: 'buttons', value: 'series', options: [['series', 'Series'], ['parallel', 'Parallel']] });
  m.param({ id: 'on', label: 'Close the switch', type: 'toggle', value: true });
  m.param({ id: 'V', label: 'Battery voltage', type: 'range', min: 1.5, max: 12, step: 1.5, value: 6, unit: ' V' });
  m.param({ id: 'R', label: 'Resistance of each bulb', type: 'range', min: 1, max: 10, step: 1, value: 4, unit: ' Ω' });
  m.param({ id: 'fuse', label: 'Remove the middle bulb', type: 'toggle', value: false });
  let key = '', paths = [];
  const build = (mode, fuse) => {
    wires.clear(); paths = [];
    const add = (pts) => { for (let i = 0; i < pts.length - 1; i++) wires.add(cyl(pts[i], pts[i + 1], 0.035, wire, 8)); };
    const y = 0.12;
    if (mode === 'series') {
      bulbs.forEach((b, i) => { b.position.set(-1.6 + i * 1.6, 0, -1.2); });
      const loop = [V(0.8, y, 1.8), V(2.6, y, 1.8), V(2.6, y, -1.2), V(1.6, y, -1.2), V(0, y, -1.2), V(-1.6, y, -1.2), V(-2.6, y, -1.2), V(-2.6, y, 1.8), V(-0.7, y, 1.8)];
      add(loop); paths.push({ pts: loop, w: 1, broken: fuse });
    } else {
      bulbs.forEach((b, i) => { b.position.set(-1.6 + i * 1.6, 0, -0.2); });
      add([V(0.8, y, 1.8), V(2.6, y, 1.8), V(2.6, y, -1.4), V(-2.6, y, -1.4), V(-2.6, y, 1.8), V(-0.7, y, 1.8)]);
      add([V(-2.6, y, 0.9), V(2.6, y, 0.9)]);
      [-1.6, 0, 1.6].forEach((x, i) => { add([V(x, y, 0.9), V(x, y, -1.4)]); paths.push({ pts: [V(0.8, y, 1.8), V(2.6, y, 1.8), V(2.6, y, 0.9), V(x, y, 0.9), V(x, y, -1.4), V(-2.6, y, -1.4), V(-2.6, y, 1.8), V(-0.7, y, 1.8)], w: 1 / 3, broken: fuse && i === 1 }); });
    }
    paths.forEach((p) => (p.curve = new THREE.CatmullRomCurve3(p.pts, false, 'catmullrom', 0)));
    bulbs[1].visible = !fuse;
  };
  const calc = (P) => { const n = P.fuse ? 2 : 3; if (!P.on) return { Rt: 0, I: 0, Ib: [0, 0, 0], Pb: [0, 0, 0] };
    if ((P.mode || 'series') === 'series') { if (P.fuse) return { Rt: Infinity, I: 0, Ib: [0, 0, 0], Pb: [0, 0, 0] }; const Rt = 3 * P.R, I = P.V / Rt; return { Rt, I, Ib: [I, I, I], Pb: [I * I * P.R, I * I * P.R, I * I * P.R] }; }
    const Rt = P.R / n, I = P.V / Rt, ib = P.V / P.R; return { Rt, I, Ib: [ib, P.fuse ? 0 : ib, ib], Pb: [ib * ib * P.R, P.fuse ? 0 : ib * ib * P.R, ib * ib * P.R] }; };
  let ph = 0;
  m.update = (P, t, dt) => {
    const mode = P.mode || m.mode, k = mode + P.fuse; if (k !== key) { key = k; build(mode, P.fuse); }
    lever.rotation.z = P.on ? 0 : 0.6; const c = calc({ ...P, mode });
    glows.forEach(([gl, fil], i) => { const b = clamp(c.Pb[i] / 9, 0, 3); gl.material.emissiveIntensity = b * 1.6; fil.material.emissiveIntensity = b * 4; });
    ph += dt * clamp(c.I, 0, 6) * 0.08;
    let k2 = 0; const per = Math.floor(NE / paths.length);
    paths.forEach((p, pi) => { const flow = !p.broken && c.I > 0; for (let j = 0; j < per; j++, k2++) { const u = (j / per + ph * (mode === 'parallel' ? 1 : 1)) % 1; const pt = p.curve.getPointAt(1 - u); place(el, k2, pt.x, pt.y + 0.05, pt.z, flow ? 1 : 0); } });
    for (; k2 < NE; k2++) place(el, k2, 0, -10, 0, 0);
    el.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => { const c = calc({ ...P, mode: P.mode || 'series' }); const ser = (P.mode || 'series') === 'series';
    return { title: `${ser ? 'Series' : 'Parallel'}: R = ${isFinite(c.Rt) ? c.Rt.toFixed(2) : '∞'} Ω · I = ${c.I.toFixed(2)} A`, lines: [ser ? 'Rs = R₁ + R₂ + R₃ · same current through every bulb' : '1/Rp = 1/R₁ + 1/R₂ + 1/R₃ · same voltage across every bulb', `Power per bulb: ${c.Pb.map((p) => p.toFixed(1)).join(' W, ')} W`, P.fuse ? (ser ? 'One bulb removed → the whole series circuit breaks!' : 'One bulb removed → the others stay lit. That is why homes use parallel wiring.') : 'Ohm\'s law: V = IR'] }; };
  return m;
}

/* ================= MAGNETIC FIELD: wire, loop, solenoid (Biot–Savart) ================= */
function fieldFrom(segsArr, p, out) {
  out.set(0, 0, 0); const r = new THREE.Vector3(), c = new THREE.Vector3();
  for (const s of segsArr) { r.subVectors(p, s.m); const d2 = Math.max(r.lengthSq(), 0.004); c.crossVectors(s.dl, r).multiplyScalar(1 / (d2 * Math.sqrt(d2))); out.add(c); }
  return out;
}
function traceLine(segsArr, seed, maxSteps = 900, h = 0.045, bound = 5.2) {
  const pts = [seed.clone()], p = seed.clone(), B = new THREE.Vector3(), k1 = new THREE.Vector3(), mid = new THREE.Vector3();
  for (let i = 0; i < maxSteps; i++) {
    fieldFrom(segsArr, p, B); if (B.lengthSq() < 1e-12) break; k1.copy(B).normalize();
    mid.copy(p).addScaledVector(k1, h / 2); fieldFrom(segsArr, mid, B); B.normalize(); p.addScaledVector(B, h); pts.push(p.clone());
    if (p.length() > bound) break; if (i > 30 && p.distanceTo(seed) < h * 1.2) { pts.push(seed.clone()); break; }
  }
  return pts;
}
export function magneticField() {
  const m = createModel({ mode: 'solenoid', view: [0.2, 0.5, 1], zoom: 1.25, floor: false, refit: true });
  const cu = metal(0xd9874a, { roughness: 0.3 });
  const wire = cyl(V(0, -2.6, 0), V(0, 2.6, 0), 0.07, cu); const board = new THREE.Mesh(new THREE.BoxGeometry(5, 0.05, 5), M(0xeef2f8, { roughness: 0.9, transparent: true, opacity: 0.18 })); const wg = new THREE.Group(); wg.add(wire, board);
  m.part('wire', 'Straight current-carrying wire', 'The field lines are concentric circles around the wire. Right-hand thumb rule: thumb along the current, curled fingers show the field direction. B gets weaker farther away.', wg, { mode: 'wire' });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.07, 16, 96), cu); const lb = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 0.05), M(0xeef2f8, { roughness: 0.9, transparent: true, opacity: 0.12 })); lb.rotation.x = Math.PI / 2; const lg = new THREE.Group(); lg.add(ring, lb);
  m.part('loop', 'Circular loop', 'Near the wire the lines are circles. At the centre they become almost straight and parallel, perpendicular to the plane of the loop. More turns → stronger field.', lg, { mode: 'loop' });
  const LEN = 3.2, RAD = 0.75, TURNS = 12;
  const coil = new THREE.Group(); const helixPts = []; for (let i = 0; i <= TURNS * 40; i++) { const a = (i / 40) * TAU, x = -LEN / 2 + (i / (TURNS * 40)) * LEN; helixPts.push(V(x, Math.cos(a) * RAD, Math.sin(a) * RAD)); }
  coil.add(tubeAlong(helixPts, 0.045, cu, { radial: 8, seg: TURNS * 80 }));
  m.part('sol', 'Solenoid (coil of many turns)', 'Inside: strong, uniform field of parallel lines. Outside: like a bar magnet, one end acts as N and the other as S. With a soft iron core it becomes an electromagnet.', coil, { mode: 'solenoid' });
  const lines = new THREE.Group(); m.add(lines); lines.userData.noFit = true;
  const needles = new THREE.Group(); m.add(needles); needles.userData.noFit = true;
  const poleN = label('N', LEN / 2 + 0.55, 0, 0, 0.5, '#ff6a6a'), poleS = label('S', -LEN / 2 - 0.55, 0, 0, 0.5, '#6aa8ff'); m.add(poleN, poleS);
  const NDOT = 260, dots = swarm(NDOT, 0.045, glow(0x7dffc8, 2.5), 8); m.group.add(dots); dots.userData.noFit = true;
  const curA = arrow(V(), V(0, 1, 0), 0xffd36b, 0.05); m.add(curA); curA.userData.noFit = true;
  m.param({ id: 'mode', label: 'Conductor', type: 'buttons', value: 'solenoid', options: [['wire', 'Straight wire'], ['loop', 'Circular loop'], ['solenoid', 'Solenoid']] });
  m.param({ id: 'I', label: 'Current', type: 'range', min: 1, max: 10, step: 1, value: 5, unit: ' A' });
  m.param({ id: 'rev', label: 'Reverse the current', type: 'toggle', value: false });
  m.param({ id: 'comp', label: 'Show compass needles', type: 'toggle', value: true });
  const cache = {};
  const segsFor = (mode) => {
    const out = [];
    const push = (a, b) => out.push({ m: a.clone().add(b).multiplyScalar(0.5), dl: b.clone().sub(a) });
    if (mode === 'wire') for (let i = 0; i < 60; i++) push(V(0, -6 + i * 0.2, 0), V(0, -6 + (i + 1) * 0.2, 0));
    else if (mode === 'loop') for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU, b = ((i + 1) / 64) * TAU; push(V(Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2), V(Math.cos(b) * 1.2, 0, Math.sin(b) * 1.2)); }
    else for (let i = 0; i < helixPts.length - 1; i += 2) push(helixPts[i], helixPts[Math.min(i + 2, helixPts.length - 1)]);
    return out;
  };
  const build = (mode) => {
    if (cache[mode]) return cache[mode];
    const S = segsFor(mode), polys = [];
    let seeds = [];
    if (mode === 'wire') seeds = [0.35, 0.7, 1.1, 1.6, 2.2].flatMap((r) => [V(r, -1.2, 0), V(r, 1.2, 0)]);
    else if (mode === 'loop') seeds = [-0.9, -0.55, -0.2, 0.2, 0.55, 0.9, -1.5, 1.5, -1.9, 1.9].map((x) => V(x, 0.001, 0));
    else seeds = [-0.55, -0.3, -0.1, 0.1, 0.3, 0.55].flatMap((y) => [V(0, y, 0), V(0, 0, y)]);
    seeds.forEach((sd) => { const fwd = traceLine(S, sd), back = traceLine(S.map((s) => ({ m: s.m, dl: s.dl.clone().negate() })), sd); const poly = back.reverse().concat(fwd.slice(1)); if (poly.length > 8) polys.push(poly); });
    // compass grid
    const grid = [];
    if (mode === 'wire') for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { if (x === 0 && z === 0) continue; grid.push(V(x * 0.8, 0.05, z * 0.8)); }
    else if (mode === 'loop') for (let x = -3; x <= 3; x++) for (let y = -2; y <= 2; y++) grid.push(V(x * 0.7, y * 0.7 + 0.0001, 0.6 * 0 + 0.0));
    else for (let x = -4; x <= 4; x++) for (let y = -2; y <= 2; y++) grid.push(V(x * 0.62, y * 0.62, 0.0));
    const dirs = grid.map((p) => fieldFrom(S, p, new THREE.Vector3()).normalize());
    return (cache[mode] = { polys, grid, dirs, S });
  };
  const needleGeo = new THREE.ConeGeometry(0.06, 0.22, 8), nRed = M(0xff4a4a, { emissive: 0x400000, emissiveIntensity: 0.4 }), nWhite = M(0xf4f4f4);
  let key = '', curves = [];
  m.update = (P, t) => {
    const mode = P.mode || m.mode, sgn = P.rev ? -1 : 1, k = mode + sgn;
    if (k !== key) {
      key = k; const c = build(mode); lines.clear(); needles.clear(); curves = [];
      const lm = glow(0x5ee6c8, 0.9, { transparent: true, opacity: 0.7 });
      c.polys.forEach((poly) => { const pts = sgn > 0 ? poly : poly.slice().reverse(); const cv = new THREE.CatmullRomCurve3(pts); curves.push(cv); lines.add(new THREE.Mesh(new THREE.TubeGeometry(cv, Math.min(600, pts.length), 0.012, 5, false), lm)); });
      c.grid.forEach((p, i) => { const d = c.dirs[i].clone().multiplyScalar(sgn); const g = new THREE.Group(); const a = new THREE.Mesh(needleGeo, nRed); a.position.y = 0.11; const b = new THREE.Mesh(needleGeo, nWhite); b.rotation.z = Math.PI; b.position.y = -0.11; g.add(a, b); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), d); needles.add(g); });
      poleN.visible = poleS.visible = mode === 'solenoid'; poleN.position.x = (LEN / 2 + 0.55) * sgn; poleS.position.x = -(LEN / 2 + 0.55) * sgn;
      if (mode === 'wire') { curA.visible = true; setArrow(curA, V(1.3, -1.6 * sgn, 1.3).setY(-1.6 * sgn), V(1.3, 1.6 * sgn, 1.3)); curA.position.set(-1.3, 0, -1.3); }
      else if (mode === 'loop') { curA.visible = true; curA.position.set(0, 0, 0); setArrow(curA, V(1.2, 0.25, -0.8 * sgn), V(1.2, 0.25, 0.8 * sgn)); }
      else { curA.visible = true; curA.position.set(0, 0, 0); setArrow(curA, V(-0.4, RAD + 0.35, -0.6 * sgn), V(-0.4, RAD + 0.35, 0.6 * sgn)); }
    }
    needles.visible = !!P.comp;
    const per = Math.max(1, Math.floor(NDOT / Math.max(1, curves.length))); let i = 0;
    curves.forEach((cv) => { for (let j = 0; j < per && i < NDOT; j++, i++) { const u = (j / per + t * 0.02 * P.I) % 1; const pt = cv.getPointAt(u); place(dots, i, pt.x, pt.y, pt.z, 1); } });
    for (; i < NDOT; i++) place(dots, i, 0, -50, 0, 0);
    dots.instanceMatrix.needsUpdate = true; lines.children.forEach((l) => (l.material.opacity = 0.25 + P.I * 0.06));
  };
  m.hud = (P) => { const mode = P.mode || 'solenoid', mu = 4 * Math.PI * 1e-7;
    return mode === 'wire' ? { title: `B at 5 cm = ${((mu * P.I) / (2 * Math.PI * 0.05) * 1e6).toFixed(1)} µT`, lines: ['Field lines: concentric circles around the wire.', 'B ∝ I and B ∝ 1/r (weaker farther away).', 'Right-hand thumb rule gives the direction.'] }
      : mode === 'loop' ? { title: 'Field of a circular loop', lines: ['Lines are circles near the wire, straight at the centre.', 'B at centre ∝ I and ∝ number of turns.', `Reversing the current flips every compass needle (current ${P.rev ? 'reversed' : 'normal'}).`] }
        : { title: `B inside ≈ ${(mu * (TURNS / 0.032) * P.I * 1000).toFixed(2)} mT (uniform)`, lines: ['Solenoid behaves like a bar magnet: N at one end, S at the other.', 'Field inside is strong and uniform: parallel straight lines.', 'Add a soft-iron core → electromagnet.'] }; };
  return m;
}
