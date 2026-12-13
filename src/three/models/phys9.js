// Class 9 Physics (NCERT Exploration 2026–27): motion, force, work & machines, sound.
import * as THREE from 'three';
import { createModel, M, glow, glass, sphere, cyl, V, TAU, clamp, smooth, mulberry, tubeAlong } from '../kit.js';
import { label, wideLabel, swarm, place, metal, plastic, arrow, setArrow, beam } from './scikit.js';

function car(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.32, 0.6), plastic(color)); body.position.y = 0.32; g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.26, 0.52), glass(0x9fd0ff, 0.6)); cab.position.set(-0.05, 0.6, 0); g.add(cab);
  const wheels = [];
  [[-0.38, 0.31], [0.38, 0.31], [-0.38, -0.31], [0.38, -0.31]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 20), M(0x1a1d24, { roughness: 0.8 })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.16, z); g.add(w); wheels.push(w); });
  g.userData.wheels = wheels; return g;
}
/** A glowing line graph on a dark board, updated each frame. */
function graphBoard(w, h, color, title, xl, yl) {
  const g = new THREE.Group();
  const board = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M(0x0c1426, { roughness: 0.9, clearcoat: 0, transparent: true, opacity: 0.85, sheen: 0 })); g.add(board);
  const ax = glow(0x9fb6d8, 0.6);
  g.add(cyl(V(-w / 2 + 0.25, -h / 2 + 0.25, 0.01), V(w / 2 - 0.15, -h / 2 + 0.25, 0.01), 0.012, ax));
  g.add(cyl(V(-w / 2 + 0.25, -h / 2 + 0.25, 0.01), V(-w / 2 + 0.25, h / 2 - 0.2, 0.01), 0.012, ax));
  g.add(wideLabel(title, 0, h / 2 + 0.18, 0.02, 0.22));
  g.add(label(xl, w / 2 - 0.25, -h / 2 + 0.08, 0.02, 0.18, '#9fb6d8')); g.add(label(yl, -w / 2 + 0.45, h / 2 - 0.12, 0.02, 0.18, '#9fb6d8'));
  const N = 120, pos = new Float32Array(N * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setDrawRange(0, 0);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, linewidth: 2 })); g.add(line);
  const dot = sphere(0.05, glow(color, 2.5), 0, 0, 0.03, 12); g.add(dot);
  g.userData.plot = (f, tMax, yMax, tNow) => { // f(t) -> y
    const n = Math.max(2, Math.round((Math.min(tNow, tMax) / tMax) * (N - 1)) + 1);
    for (let i = 0; i < n; i++) { const tt = (i / (N - 1)) * tMax; const tc = Math.min(tt, tNow); pos[i * 3] = -w / 2 + 0.25 + (tc / tMax) * (w - 0.5); pos[i * 3 + 1] = -h / 2 + 0.25 + clamp(f(tc) / yMax, 0, 1) * (h - 0.55); pos[i * 3 + 2] = 0.02; }
    geo.attributes.position.needsUpdate = true; geo.setDrawRange(0, n); geo.computeBoundingSphere();
    dot.position.set(pos[(n - 1) * 3], pos[(n - 1) * 3 + 1], 0.03);
  };
  return g;
}

/* ================= MOTION GRAPHS ================= */
export function motionGraphs() {
  const m = createModel({ view: [0, 0.35, 1], zoom: 0.8, floor: false });
  const road = new THREE.Mesh(new THREE.BoxGeometry(12, 0.06, 1.4), M(0x2a2f3a, { roughness: 0.9, clearcoat: 0 })); road.position.set(0, -0.03, 0);
  const marks = new THREE.Group(); marks.add(road);
  for (let i = 0; i <= 10; i++) { const x = -5.5 + i * 1.1; marks.add(cyl(V(x, 0.005, 0.72), V(x, 0.005, 0.9), 0.02, glow(0xffffff, 0.8))); marks.add(label(`${i * 10} m`, x, 0.05, 1.15, 0.2, '#9fb6d8')); }
  m.part('road', 'Track with distance marks', 'Every mark is 10 m apart. Position is measured from the start (origin). Displacement is the shortest distance from start to finish, with direction.', marks);
  const c = car(0x5ee6c8); m.part('car', 'Moving car', 'Watch how far the car goes in each equal second. Equal distances in equal times = uniform motion. Increasing distances = acceleration.', c);
  const vArrow = arrow(V(0, 1.0, 0), V(1, 1.0, 0), 0xffd36b, 0.035); m.add(vArrow);
  const ghosts = new THREE.Group(); m.add(ghosts);
  for (let i = 0; i < 11; i++) ghosts.add(sphere(0.06, glow(0x7c8cff, 1.5), 0, 0.02, -0.5, 10));
  const g1 = graphBoard(3.6, 2.2, 0x5ee6c8, 'Distance–time graph', 't (s)', 's (m)'); g1.position.set(-2.1, 2.6, -0.8);
  const g2 = graphBoard(3.6, 2.2, 0xffb36b, 'Velocity–time graph', 't (s)', 'v (m/s)'); g2.position.set(2.1, 2.6, -0.8);
  m.part('gst', 'Distance–time graph', 'Slope of the s–t graph = speed. A straight line means uniform speed; a curve bending upward means the car is speeding up.', g1);
  m.part('gvt', 'Velocity–time graph', 'Slope of the v–t graph = acceleration. Area under the v–t graph = distance travelled. A horizontal line means constant velocity.', g2);
  m.param({ id: 'type', label: 'Type of motion', type: 'buttons', value: 'acc', options: [['uni', 'Uniform'], ['acc', 'Speeding up'], ['dec', 'Slowing down']] });
  m.param({ id: 'u', label: 'Initial velocity u', type: 'range', min: 0, max: 20, step: 1, value: 2, unit: ' m/s' });
  m.param({ id: 'a', label: 'Acceleration a (size)', type: 'range', min: 0.5, max: 4, step: 0.5, value: 2, unit: ' m/s²' });
  m.param({ id: 'go', label: 'Restart run', type: 'action', value: 0 });
  let T = 0, last = 0; const TM = 10;
  const kin = (P, t) => { const a = P.type === 'uni' ? 0 : P.type === 'acc' ? P.a : -P.a; const u = P.type === 'dec' ? Math.max(P.u, 10) : P.u; const tStop = a < 0 ? u / -a : Infinity; const tt = Math.min(t, tStop); return { a: t > tStop ? 0 : a, u, v: u + a * tt, s: u * tt + 0.5 * a * tt * tt }; };
  m.update = (P, t, dt) => {
    if (P.go !== last) { last = P.go; T = 0; }
    T = Math.min(TM, T + dt * 1.0); if (T >= TM) T = TM;
    const k = kin(P, T), sMax = Math.max(1, kin(P, TM).s * 1.05, 10), scale = 11 / Math.max(100, sMax);
    const x = -5.5 + k.s * scale; c.position.x = x;
    c.userData.wheels.forEach((w) => (w.rotation.y = 0)); c.userData.wheels.forEach((w) => (w.rotation.z = -k.s * scale * 6));
    setArrow(vArrow, V(x, 1.05, 0), V(x + 0.2 + k.v * 0.07, 1.05, 0));
    ghosts.children.forEach((gh, i) => { const kk = kin(P, i); gh.position.x = -5.5 + kk.s * scale; gh.visible = i <= T; });
    const vMax = Math.max(5, ...[0, 2, 4, 6, 8, 10].map((q) => kin(P, q).v)) * 1.1;
    g1.userData.plot((q) => kin(P, q).s, TM, Math.max(sMax, 1), T);
    g2.userData.plot((q) => kin(P, q).v, TM, vMax, T);
  };
  m.hud = (P) => { const k = kin(P, T); return { title: `t = ${T.toFixed(1)} s · v = ${k.v.toFixed(1)} m/s`, lines: [`s = ut + ½at² = ${k.s.toFixed(1)} m`, `v = u + at = ${k.u} + (${k.a}) × ${T.toFixed(1)} = ${k.v.toFixed(1)} m/s`, 'Purple dots show where the car was after each second.'] }; };
  return m;
}

/* ================= UNIFORM CIRCULAR MOTION ================= */
export function circularMotion() {
  const m = createModel({ view: [0.25, 0.8, 1], zoom: 0.9, floor: true });
  const hub = new THREE.Group(); hub.add(cyl(V(0, -1.2, 0), V(0, 0.3, 0), 0.08, metal(0x8892a8))); hub.add(sphere(0.14, metal(0xc9d2e3), 0, 0.3, 0));
  m.part('hub', 'Centre (hand / pivot)', 'The stone is whirled around this point. The string pulls the stone towards the centre all the time.', hub);
  const stone = sphere(0.24, M(0xff7a59, { roughness: 0.4, clearcoat: 1 }), 2, 0.3, 0, 32); m.part('stone', 'Stone (moving body)', 'Its speed stays the same but its direction changes every instant, so its velocity changes. So uniform circular motion is ACCELERATED motion.', stone);
  const str = cyl(V(0, 0.3, 0), V(2, 0.3, 0), 0.015, M(0xf2f2f2)); m.part('string', 'String (tension → centripetal force)', 'The string provides the force towards the centre. Cut it and the stone flies off along the tangent, in a straight line (Newton\'s first law).', str);
  const path = new THREE.Mesh(new THREE.TorusGeometry(2, 0.01, 6, 128), glow(0x7c8cff, 0.8, { transparent: true, opacity: 0.6 })); path.rotation.x = Math.PI / 2; path.position.y = 0.3; m.add(path);
  const vA = arrow(V(2, 0.3, 0), V(2, 0.3, -1), 0xffd36b, 0.035), cA = arrow(V(2, 0.3, 0), V(1, 0.3, 0), 0x5ee6c8, 0.035);
  m.part('vel', 'Velocity arrow (tangent)', 'At every point, the velocity is along the tangent to the circle. Its direction keeps changing.', vA);
  m.part('acc', 'Acceleration arrow (towards centre)', 'Centripetal acceleration always points to the centre: a = v²/r.', cA);
  const trail = swarm(30, 0.05, glow(0xffd36b, 1.6), 8); m.group.add(trail); trail.userData.noFit = true;
  m.param({ id: 'r', label: 'Radius r', type: 'range', min: 1, max: 3, step: 0.1, value: 2, unit: ' m' });
  m.param({ id: 'T', label: 'Time for one round T', type: 'range', min: 1, max: 6, step: 0.5, value: 3, unit: ' s' });
  m.param({ id: 'cut', label: 'Cut the string', type: 'action', value: 0 });
  let ang = 0, cutAt = null, lastCut = 0, fly = null;
  m.update = (P, t, dt) => {
    if (P.cut !== lastCut) { lastCut = P.cut; cutAt = 0; const w = TAU / P.T; fly = { p: stone.position.clone(), v: V(-Math.sin(ang), 0, -Math.cos(ang)).multiplyScalar(-w * P.r) }; }
    const r = P.r, w = TAU / P.T;
    if (cutAt === null) {
      ang += w * dt; const p = V(Math.cos(ang) * r, 0.3, -Math.sin(ang) * r); stone.position.copy(p);
      str.visible = true; setStr(p); path.scale.setScalar(r / 2);
      const vdir = V(-Math.sin(ang), 0, -Math.cos(ang)), v = w * r;
      setArrow(vA, p, p.clone().add(vdir.multiplyScalar(0.35 + v * 0.18)));
      setArrow(cA, p, p.clone().add(V(-Math.cos(ang), 0, Math.sin(ang)).multiplyScalar(0.3 + (v * v / r) * 0.08)));
      cA.visible = true;
    } else {
      cutAt += dt; str.visible = false; cA.visible = false; stone.position.addScaledVector(fly.v, dt);
      setArrow(vA, stone.position, stone.position.clone().add(fly.v.clone().normalize().multiplyScalar(0.35 + fly.v.length() * 0.18)));
      if (cutAt > 2.2) cutAt = null;
    }
    for (let i = 0; i < 30; i++) { const a = ang - i * 0.06; place(trail, i, Math.cos(a) * r, 0.3, -Math.sin(a) * r, cutAt === null ? 1 - i / 30 : 0); }
    trail.instanceMatrix.needsUpdate = true;
  };
  function setStr(p) { const d = p.clone().sub(V(0, 0.3, 0)), len = d.length(); str.position.copy(V(0, 0.3, 0).add(p).multiplyScalar(0.5)); str.scale.set(0.015, len, 0.015); str.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
  m.hud = (P) => { const v = (TAU * P.r) / P.T; return { title: `v = 2πr/T = ${v.toFixed(2)} m/s`, lines: [`Speed is constant, direction changes → velocity changes.`, `Centripetal acceleration a = v²/r = ${(v * v / P.r).toFixed(2)} m/s²`, 'Examples: Moon around Earth, athlete on a curved track, a merry-go-round.'] }; };
  return m;
}

/* ================= COLLISIONS & MOMENTUM ================= */
export function collisions() {
  const m = createModel({ view: [0, 0.45, 1], zoom: 0.85, floor: true });
  const track = new THREE.Group(); track.add(new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 1.0), metal(0x4a5263, { roughness: 0.4 })));
  track.add(cyl(V(-5, 0.08, 0.35), V(5, 0.08, 0.35), 0.03, metal(0xc9d2e3))); track.add(cyl(V(-5, 0.08, -0.35), V(5, 0.08, -0.35), 0.03, metal(0xc9d2e3)));
  m.part('track', 'Frictionless air track', 'With no friction and no outside force, the total momentum of the two carts stays the same before and after they collide.', track);
  const mk = (col) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 0.7), plastic(col)); b.position.y = 0.36; g.add(b); return g; };
  const A = mk(0x5ee6c8), B = mk(0xff7a9a); m.part('A', 'Cart A', 'Momentum p = m × v. Change the mass and velocity of A with the sliders.', A); m.part('B', 'Cart B', 'Starts at rest unless you give it a velocity. During the collision, A pushes B and B pushes A back equally (Newton\'s third law).', B);
  const pA = arrow(V(), V(1, 0, 0), 0x5ee6c8, 0.05), pB = arrow(V(), V(1, 0, 0), 0xff7a9a, 0.05); m.add(pA); m.add(pB);
  const fA = arrow(V(), V(1, 0, 0), 0xffd36b, 0.06), fB = arrow(V(), V(1, 0, 0), 0xffd36b, 0.06); m.add(fA); m.add(fB);
  const spark = sphere(0.25, glow(0xffe08a, 3, { transparent: true, opacity: 0.8 }), 0, 0.4, 0); m.add(spark);
  m.param({ id: 'mA', label: 'Mass of A', type: 'range', min: 1, max: 5, step: 0.5, value: 2, unit: ' kg' });
  m.param({ id: 'mB', label: 'Mass of B', type: 'range', min: 1, max: 5, step: 0.5, value: 2, unit: ' kg' });
  m.param({ id: 'uA', label: 'Velocity of A', type: 'range', min: 0.5, max: 4, step: 0.5, value: 2, unit: ' m/s' });
  m.param({ id: 'uB', label: 'Velocity of B', type: 'range', min: -2, max: 2, step: 0.5, value: 0, unit: ' m/s' });
  m.param({ id: 'kind', label: 'Collision', type: 'buttons', value: 'el', options: [['el', 'Bouncy (elastic)'], ['in', 'Sticky (inelastic)']] });
  m.param({ id: 'go', label: 'Launch carts', type: 'action', value: 0 });
  let T = -1, last = 0, st0 = null, res = null;
  const solve = (P) => { const { mA, mB, uA, uB } = P; if (P.kind === 'in') { const v = (mA * uA + mB * uB) / (mA + mB); return [v, v]; } return [((mA - mB) * uA + 2 * mB * uB) / (mA + mB), ((mB - mA) * uB + 2 * mA * uA) / (mA + mB)]; };
  m.update = (P, t, dt) => {
    if (P.go !== last) { last = P.go; T = 0; }
    res = solve(P); let xA, xB, vA = P.uA, vB = P.uB, contact = 0;
    const x0A = -3.5, x0B = 0.5, tc = (x0B - x0A - 1) / Math.max(0.01, P.uA - P.uB);
    if (T < 0) { xA = x0A; xB = x0B; vA = 0; vB = 0; }
    else { T += dt; if (T < tc) { xA = x0A + P.uA * T; xB = x0B + P.uB * T; } else { const d = T - tc, xc = x0A + P.uA * tc; xA = xc + res[0] * d; xB = xc + 1 + res[1] * d; vA = res[0]; vB = res[1]; contact = Math.max(0, 1 - d * 5); }
      if (T > tc + 4 || Math.abs(xA) > 6 || Math.abs(xB) > 6) T = -1; }
    A.position.x = clamp(xA, -5.5, 5.5); B.position.x = clamp(xB, -5.5, 5.5);
    setArrow(pA, V(A.position.x, 0.95, 0), V(A.position.x + 0.01 + P.mA * vA * 0.18, 0.95, 0)); pA.visible = Math.abs(vA) > 0.01;
    setArrow(pB, V(B.position.x, 0.95, 0), V(B.position.x + 0.01 + P.mB * vB * 0.18, 0.95, 0)); pB.visible = Math.abs(vB) > 0.01;
    fA.visible = fB.visible = contact > 0; spark.visible = contact > 0;
    if (contact > 0) { const xm = (A.position.x + B.position.x) / 2; setArrow(fA, V(xm, 0.4, 0.5), V(xm - 0.9 * contact - 0.1, 0.4, 0.5)); setArrow(fB, V(xm, 0.4, 0.5), V(xm + 0.9 * contact + 0.1, 0.4, 0.5)); spark.position.x = xm; spark.scale.setScalar(contact); }
  };
  m.hud = (P) => { const r = solve(P), before = P.mA * P.uA + P.mB * P.uB, after = P.mA * r[0] + P.mB * r[1];
    return { title: `Total momentum: ${before.toFixed(1)} → ${after.toFixed(1)} kg·m/s`, lines: [`Before: ${P.mA}×${P.uA} + ${P.mB}×${P.uB} = ${before.toFixed(1)}`, `After: A ${r[0].toFixed(2)} m/s, B ${r[1].toFixed(2)} m/s (m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂)`, 'Yellow arrows: equal and opposite forces during contact (3rd law).'] }; };
  return m;
}

/* ================= SIMPLE MACHINES ================= */
export function simpleMachines() {
  const m = createModel({ mode: 'lever', view: [0.1, 0.3, 1], zoom: 0.9, floor: true, refit: true });
  // lever
  const lev = new THREE.Group(); m.part('l_beam', 'Lever arm (rigid bar)', 'A lever is a rigid bar that turns about a fixed point. Load × load arm = effort × effort arm.', lev, { mode: 'lever' });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 0.4), M(0xc8955a, { roughness: 0.6 })); lev.add(bar);
  const fulc = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 3), metal(0x8892a8)); fulc.position.y = -0.38;
  const fg = new THREE.Group(); fg.add(fulc); m.part('l_f', 'Fulcrum', 'The fixed point about which the lever turns. Moving it closer to the load makes the effort smaller.', fg, { mode: 'lever' });
  const load = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), metal(0x9aa6bf)); const lg = new THREE.Group(); lg.add(load); lg.add(label('Load 600 N', 0, 0.65, 0, 0.26));
  m.part('l_load', 'Load (600 N)', 'The weight to be lifted.', lg, { mode: 'lever' });
  const eArrow = arrow(V(0, 1.4, 0), V(0, 0.2, 0), 0xffd36b, 0.05); const eg = new THREE.Group(); eg.add(eArrow); const eLbl = label('Effort', 0, 1.65, 0, 0.26); eg.add(eLbl);
  m.part('l_eff', 'Effort', 'The force you apply. Its size is shown live in the panel.', eg, { mode: 'lever' });
  // pulley
  const pul = new THREE.Group();
  const beamTop = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 0.4), metal(0x5a6274)); beamTop.position.y = 3.0; pul.add(beamTop);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 12, 40), metal(0xc9d2e3)); wheel.position.set(-0.4, 2.45, 0); pul.add(wheel);
  const wheel2 = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 12, 40), metal(0xffd36b)); pul.add(wheel2);
  m.part('p_fixed', 'Fixed pulley', 'A fixed pulley only changes the direction of the force. MA = 1, but pulling down is easier than lifting up.', pul, { mode: 'pulley' });
  const ropes = new THREE.Group(); m.part('p_rope', 'Rope', 'With a movable pulley the load hangs on two rope segments, so each carries half the load. MA = 2.', ropes, { mode: 'pulley' });
  const pLoad = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), metal(0x9aa6bf)); const plg = new THREE.Group(); plg.add(pLoad); m.part('p_load', 'Load', 'Load raised by the pulley system.', plg, { mode: 'pulley' });
  // incline
  const inc = new THREE.Group(); m.part('i_ramp', 'Inclined plane (ramp)', 'Pushing a load up a long gentle slope needs less force than lifting it straight up, but you push it a longer distance. MA = length ÷ height.', inc, { mode: 'incline' });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), plastic(0xff7a59)); const bg = new THREE.Group(); bg.add(box); m.part('i_box', 'Load box', 'Moved slowly up the ramp at constant speed.', bg, { mode: 'incline' });
  const iArrow = arrow(V(), V(1, 0, 0), 0xffd36b, 0.05); bg.add(iArrow);
  m.param({ id: 'mode', label: 'Machine', type: 'buttons', value: 'lever', options: [['lever', 'Lever'], ['pulley', 'Pulley'], ['incline', 'Inclined plane']] });
  m.param({ id: 'f', label: 'Lever: fulcrum position', type: 'range', min: -2, max: 2, step: 0.1, value: -1.2 });
  m.param({ id: 'mov', label: 'Pulley: add movable pulley', type: 'toggle', value: true });
  m.param({ id: 'ang', label: 'Ramp angle', type: 'range', min: 10, max: 60, step: 1, value: 25, unit: '°' });
  m.param({ id: 'lift', label: 'Lift progress', type: 'range', min: 0, max: 1, step: 0.01, value: 0.4 });
  let rampKey = '';
  const ropeMat = M(0xe8dcc0, { roughness: 0.8 });
  m.update = (P) => {
    // lever (class 1)
    const f = P.f, la = Math.abs(-3 + 0.35 - f), ea = Math.abs(3 - f), E = (600 * la) / ea, tilt = (P.lift - 0.5) * 0.35;
    lev.position.set(f, 0.6, 0); bar.position.x = -f; lev.rotation.z = -tilt; fg.position.set(f, 0.6, 0);
    const lp = V(-3 + 0.35 - f, 0.06, 0).applyAxisAngle(V(0, 0, 1), -tilt).add(V(f, 0.6, 0)); lg.position.set(lp.x, lp.y + 0.35, 0);
    const ep = V(3 - f - 0.1, 0.06, 0).applyAxisAngle(V(0, 0, 1), -tilt).add(V(f, 0.6, 0)); eg.position.set(ep.x, ep.y, 0); eArrow.scale.setScalar(clamp(E / 600, 0.3, 2));
    m._lev = { la, ea, E };
    // pulley
    const h = 0.4 + P.lift * 1.2; ropes.clear();
    if (P.mov) {
      wheel2.visible = true; wheel2.position.set(0.4, h + 0.55, 0); pLoad.position.set(0.4, h, 0); wheel.position.set(-0.4, 2.45, 0);
      ropes.add(cyl(V(0.8, 3, 0), V(0.8, h + 0.55, 0), 0.025, ropeMat)); ropes.add(cyl(V(0, h + 0.55, 0), V(0, 2.45, 0), 0.025, ropeMat)); ropes.add(cyl(V(-0.8, 2.45, 0), V(-0.8, 1.2 - P.lift * 2.4, 0), 0.025, ropeMat));
    } else {
      wheel2.visible = false; pLoad.position.set(0, h, 0); wheel.position.set(-0.4, 2.45, 0);
      ropes.add(cyl(V(0, h + 0.3, 0), V(0, 2.45, 0), 0.025, ropeMat)); ropes.add(cyl(V(-0.8, 2.45, 0), V(-0.8, 1.4 - P.lift * 1.2, 0), 0.025, ropeMat));
    }
    // incline
    const k = String(P.ang); if (k !== rampKey) {
      rampKey = k; inc.clear(); const a = (P.ang * Math.PI) / 180, L = 5, H = L * Math.sin(a), W = L * Math.cos(a);
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(W, 0); sh.lineTo(0, H); sh.lineTo(0, 0);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }); geo.translate(-W / 2, 0, -0.6);
      inc.add(new THREE.Mesh(geo, M(0x7a8aa8, { roughness: 0.6 }))); inc.userData = { a, L, H, W };
    }
    const { a, L, H, W } = inc.userData, s = P.lift * L * 0.85 + 0.4;
    const px = W / 2 - s * Math.cos(a), py = s * Math.sin(a);
    bg.position.set(px - Math.sin(a) * 0.3, py + Math.cos(a) * 0.3, 0); bg.rotation.z = -a; box.rotation.z = 0;
    setArrow(iArrow, V(0.35, 0, 0), V(0.35 + 0.4 + Math.sin(a) * 1.6, 0, 0)); iArrow.rotation.z = Math.PI;
  };
  m.hud = (P) => {
    if (P.mode === 'pulley') return { title: P.mov ? 'Movable + fixed pulley: MA = 2' : 'Single fixed pulley: MA = 1', lines: [`Load 600 N → effort ${P.mov ? 300 : 600} N (ignoring friction)`, `Rope pulled: ${(P.mov ? 2 : 1) * 1.2} m to lift the load 1.2 m`, 'Work in = Work out (ideal machine)'] };
    if (P.mode === 'incline') { const a = (P.ang * Math.PI) / 180; return { title: `MA = L / h = ${(1 / Math.sin(a)).toFixed(2)}`, lines: [`Lifting 600 N straight up needs 600 N.`, `Pushing up the ${P.ang}° ramp needs ${(600 * Math.sin(a)).toFixed(0)} N.`, 'Gentler slope → smaller effort, longer distance.'] }; }
    const l = m._lev || { la: 1, ea: 1, E: 600 }; return { title: `Effort = ${l.E.toFixed(0)} N · MA = ${(600 / l.E).toFixed(2)}`, lines: [`Load × load arm = Effort × effort arm`, `600 × ${l.la.toFixed(2)} = ${l.E.toFixed(0)} × ${l.ea.toFixed(2)}`, 'Class I lever (fulcrum in the middle): seesaw, scissors, crowbar.'] };
  };
  return m;
}

/* ================= SOUND WAVES ================= */
export function soundWaves() {
  const m = createModel({ view: [0.05, 0.12, 1], zoom: 0.8, floor: true });
  const spk = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 1.8), plastic(0x1e2330)); box.position.x = -4.6; spk.add(box);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.4, 40, 1, true), M(0x3a4052, { side: THREE.DoubleSide })); cone.rotation.z = -Math.PI / 2; cone.position.x = -4.05; spk.add(cone);
  const dome = sphere(0.18, metal(0xc9d2e3), -3.9, 0, 0); spk.add(dome);
  m.part('spk', 'Vibrating source (speaker)', 'Sound is made by vibrating objects. The speaker cone moves forward and back, pushing and pulling the air layers next to it.', spk);
  const NX = 90, NY = 6, NZ = 2, N = NX * NY * NZ;
  const air = swarm(N, 0.035, M(0xffffff, { emissive: 0x1a3a8f, emissiveIntensity: 0.3, roughness: 0.4 }), 6); m.group.add(air); air.userData.noFit = true;
  const airBox = new THREE.Mesh(new THREE.BoxGeometry(8, 1.6, 1.6), glass(0x5aa0ff, 0.04)); airBox.position.x = 0.4;
  m.part('air', 'Air particles (medium)', 'Air particles only vibrate back and forth about their own positions; they do not travel with the sound. Sound needs a medium, so it cannot travel in vacuum.', airBox, { back: true });
  const col = new THREE.Color();
  // pressure graph
  const NP = 140, pp = new Float32Array(NP * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pLine = new THREE.Line(pg, new THREE.LineBasicMaterial({ color: 0xffd36b })); const pgG = new THREE.Group(); pgG.add(pLine);
  pgG.add(cyl(V(-3.6, 1.8, 0), V(4.4, 1.8, 0), 0.008, glow(0x9fb6d8, 0.5)));
  pgG.add(wideLabel('Density / pressure', -2.2, 2.55, 0, 0.2, '#ffd36b'));
  m.part('graph', 'Pressure graph', 'Peaks are compressions (C: particles crowded, high pressure). Troughs are rarefactions (R: particles spread out, low pressure). One C + one R = one wavelength λ.', pgG);
  const lam = new THREE.Group(); m.add(lam);
  m.param({ id: 'f', label: 'Frequency (pitch)', type: 'range', min: 100, max: 800, step: 10, value: 340, unit: ' Hz' });
  m.param({ id: 'amp', label: 'Amplitude (loudness)', type: 'range', min: 0.2, max: 1, step: 0.05, value: 0.6 });
  m.param({ id: 'slow', label: 'Slow motion', type: 'toggle', value: true });
  const v = 340;
  let ph = 0;
  m.update = (P, t, dt) => {
    const k = (P.f / 340) * 2.6, A = P.amp * 0.42; ph += dt * (P.slow ? 3 : 12) * (P.f / 340);
    cone.position.x = -4.05 + Math.sin(ph) * A * 0.8; dome.position.x = -3.9 + Math.sin(ph) * A * 0.8;
    let i = 0;
    for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) for (let z = 0; z < NZ; z++) {
      const x0 = -3.5 + (x / NX) * 7.8, d = Math.sin(ph - k * (x0 + 3.5)) * A;
      const dens = Math.cos(ph - k * (x0 + 3.5)); col.setRGB(0.25 + 0.75 * Math.max(0, dens), 0.45 + 0.4 * Math.max(0, dens), 1); air.setColorAt(i, col);
      place(air, i++, x0 + d, -0.65 + (y / (NY - 1)) * 1.3, -0.65 + (z / (NZ - 1)) * 1.3, 1);
    }
    air.instanceMatrix.needsUpdate = true; if (air.instanceColor) air.instanceColor.needsUpdate = true;
    for (let j = 0; j < NP; j++) { const x0 = -3.5 + (j / (NP - 1)) * 7.8; pp[j * 3] = x0; pp[j * 3 + 1] = 1.8 + Math.cos(ph - k * (x0 + 3.5)) * P.amp * 0.55; pp[j * 3 + 2] = 0; }
    pg.attributes.position.needsUpdate = true; pg.computeBoundingSphere();
  };
  m.hud = (P) => ({ title: `λ = v / f = ${(v / P.f).toFixed(2)} m`, lines: [`Speed of sound in air ≈ 340 m/s · f = ${P.f} Hz · T = ${(1000 / P.f).toFixed(2)} ms`, `Higher frequency → higher pitch, shorter wavelength.`, `Bigger amplitude → louder sound. Humans hear 20 Hz – 20,000 Hz.`] });
  return m;
}
