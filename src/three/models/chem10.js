// Class 10 Chemistry (NCERT): reactions, acids/bases, metals & non-metals, carbon compounds.
import * as THREE from 'three';
import { createModel, organicMat, M, glow, glass, sphere, cyl, V, TAU, clamp, smooth, mulberry, blob } from '../kit.js';
import { label, wideLabel, swarm, place, beaker, liquid, metal, plastic } from './scikit.js';
import { shells } from './chem9.js';

/* ================= ELECTROLYSIS OF WATER ================= */
export function electrolysis() {
  const m = createModel({ view: [0.15, 0.3, 1], zoom: 0.9, floor: true });
  const tank = beaker(1.7, 1.6, 0x8fc8ff, 0.8); tank.g.position.y = -0.5; tank.g.scale.z = 0.6;
  m.part('tank', 'Water with a few drops of dilute H₂SO₄', 'Pure water hardly conducts electricity. A little acid provides ions so current can flow.', tank.g, { back: true });
  const tubeM = glass(0xffffff, 0.3);
  const mkTube = (x) => { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.4, 32, 1, true), tubeM); t.position.y = 0.6; g.add(t); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 12, 0, TAU, 0, Math.PI / 2), tubeM); cap.position.y = 1.8; g.add(cap);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 32), liquid(0x8fc8ff, 0.55)); g.add(w); g.position.x = x; g.userData.water = w; return g; };
  const tC = mkTube(-0.8), tA = mkTube(0.8);
  m.part('cath', 'Cathode tube (−): hydrogen', 'At the negative electrode, H⁺ ions gain electrons: 4H⁺ + 4e⁻ → 2H₂. Hydrogen collects here. Test: burns with a POP sound.', tC);
  m.part('anod', 'Anode tube (+): oxygen', 'At the positive electrode, oxygen gas is released: 2H₂O → O₂ + 4H⁺ + 4e⁻. Test: relights a glowing splinter.', tA);
  const elec = new THREE.Group(); elec.add(cyl(V(-0.8, -1.25, 0), V(-0.8, -0.3, 0), 0.05, metal(0xd0d6e2))); elec.add(cyl(V(0.8, -1.25, 0), V(0.8, -0.3, 0), 0.05, metal(0xd0d6e2)));
  m.part('elec', 'Graphite / platinum electrodes', 'Inert electrodes that do not react. They carry current into the water.', elec);
  const bat = new THREE.Group(); const bb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.6), plastic(0x2a2f3a)); bb.position.set(0, -2.0, 0.9); bat.add(bb);
  bat.add(label('6 V', 0, -1.6, 0.9, 0.3, '#ffd36b'));
  const wm = M(0xff5a3a); bat.add(cyl(V(-0.5, -2, 0.9), V(-0.8, -1.25, 0.1), 0.025, M(0x3a7bff))); bat.add(cyl(V(0.5, -2, 0.9), V(0.8, -1.25, 0.1), 0.025, wm));
  m.part('bat', 'Battery', 'Supplies the electrical energy that decomposes water. Electrolysis is a decomposition reaction driven by electricity.', bat);
  const NB = 70, bub = swarm(NB, 0.045, glass(0xffffff, 0.7), 8); m.group.add(bub); bub.userData.noFit = true;
  const gasH = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1, 32), glow(0xff9adf, 0.4, { transparent: true, opacity: 0.35 })), gasO = gasH.clone(); gasO.material = glow(0x8affc8, 0.4, { transparent: true, opacity: 0.35 });
  tC.add(gasH); tA.add(gasO); tC.add(label('H₂', 0, 2.3, 0, 0.32)); tA.add(label('O₂', 0, 2.3, 0, 0.32));
  m.param({ id: 'on', label: 'Switch on current', type: 'toggle', value: true });
  m.param({ id: 'v', label: 'Voltage', type: 'range', min: 2, max: 12, step: 1, value: 6, unit: ' V' });
  m.param({ id: 'reset', label: 'Refill tubes', type: 'action', value: 0 });
  let vol = 0.3, last = 0; const rnd = mulberry(3), BD = Array.from({ length: NB }, () => [rnd(), rnd(), rnd()]);
  m.update = (P, t, dt) => {
    if (P.reset !== last) { last = P.reset; vol = 0; }
    if (P.on) vol = Math.min(1, vol + dt * 0.01 * P.v);
    const hH = vol * 1.6, hO = hH / 2;
    const setTube = (tb, gas, h) => { gas.scale.y = Math.max(0.001, h); gas.position.y = 1.8 - h / 2; tb.userData.water.scale.y = Math.max(0.001, 2.4 - h); tb.userData.water.position.y = 1.8 - h - (2.4 - h) / 2; };
    setTube(tC, gasH, hH); setTube(tA, gasO, hO);
    bub.visible = !!P.on;
    for (let i = 0; i < NB; i++) { const d = BD[i], isH = i % 3 !== 0, x = isH ? -0.8 : 0.8, u = (d[0] + t * (0.25 + P.v * 0.03)) % 1, top = 1.8 - (isH ? hH : hO);
      place(bub, i, x + (d[1] - 0.5) * 0.35, -0.3 + u * (top + 0.3), (d[2] - 0.5) * 0.35, u < 0.98 ? 1 : 0); }
    bub.instanceMatrix.needsUpdate = true; bb.material.emissive.setHex(P.on ? 0x221100 : 0);
  };
  m.hud = (P) => ({ title: '2H₂O(l) → 2H₂(g) + O₂(g)', lines: [`Hydrogen : Oxygen by volume = 2 : 1 (${(vol * 32).toFixed(1)} mL : ${(vol * 16).toFixed(1)} mL)`, 'Decomposition reaction using electrical energy.', P.on ? `Current on at ${P.v} V: more volts, faster bubbling.` : 'Switch on the current to start.'] });
  return m;
}

/* ================= pH & NEUTRALISATION ================= */
const PH_COL = ['#d7263d', '#e8452c', '#f2711c', '#f9a11b', '#f8d21c', '#d9e021', '#8cc63f', '#39b54a', '#1fab89', '#21a0c9', '#2a6fdb', '#3f48cc', '#5b2ca0', '#6a1b9a', '#4a148c'];
export function phScale() {
  const m = createModel({ view: [0.15, 0.35, 1], zoom: 0.9, floor: true });
  const bk = beaker(1.05, 1.9, 0xd7263d, 0.6); bk.g.position.set(-1.5, 0, 0); bk.liquid.material = liquid(0xd7263d, 0.75);
  m.part('beaker', 'Beaker: HCl + universal indicator', 'Universal indicator shows a different colour for each pH value. Start with dilute hydrochloric acid (pH ≈ 1).', bk.g);
  const bur = new THREE.Group(); bur.add(cyl(V(-1.5, 3.4, 0), V(-1.5, 1.4, 0), 0.1, glass(0xffffff, 0.35))); bur.add(cyl(V(-1.5, 3.3, 0), V(-1.5, 1.6, 0), 0.08, liquid(0xe8f0ff, 0.6)));
  const tap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), plastic(0x3a7bff)); tap.position.set(-1.5, 1.45, 0); bur.add(tap);
  m.part('bur', 'Burette with NaOH (base)', 'Add sodium hydroxide drop by drop. OH⁻ ions from the base react with H⁺ ions from the acid.', bur);
  const drop = sphere(0.07, liquid(0xe8f0ff, 0.9), -1.5, 1.3, 0, 12); m.add(drop);
  // pH scale strip
  const strip = new THREE.Group(); for (let i = 0; i < 15; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.12), M(new THREE.Color(PH_COL[i]), { roughness: 0.4, emissive: new THREE.Color(PH_COL[i]), emissiveIntensity: 0.25 })); b.position.set(0.6 + i * 0.3, 2.3, -0.6); strip.add(b); if (i % 7 === 0 || i === 14) strip.add(label(String(i), 0.6 + i * 0.3, 2.62, -0.6, 0.22)); }
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 12), glow(0xffffff, 1.5)); strip.add(ptr);
  m.part('scale', 'pH scale (0–14)', 'pH < 7 acidic (red side), pH = 7 neutral (green), pH > 7 basic (blue/purple). Each step is 10× change in H⁺ concentration.', strip);
  // molecular zoom
  const zoomG = new THREE.Group(); zoomG.position.set(2.7, 0.2, 0); const zb = new THREE.Mesh(new THREE.SphereGeometry(1.25, 40, 30), glass(0x9fd8ff, 0.12)); zoomG.add(zb);
  m.part('zoom', 'Molecular view', 'Red balls: H⁺ (as H₃O⁺). Blue balls: OH⁻. When they meet they join to form water: H⁺ + OH⁻ → H₂O. This is neutralisation.', zoomG);
  const NI = 40, hI = swarm(NI, 0.09, glow(0xff4a5a, 1.6), 10), oI = swarm(NI, 0.09, glow(0x4a8aff, 1.6), 10), wI = swarm(NI, 0.06, M(0xe8f4ff, { roughness: 0.2 }), 8);
  [hI, oI, wI].forEach((s) => { zoomG.add(s); s.userData.noFit = true; });
  const rnd = mulberry(8), ID = Array.from({ length: NI * 3 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 10]);
  m.param({ id: 'base', label: 'NaOH added', type: 'range', min: 0, max: 50, step: 0.5, value: 10, unit: ' mL' });
  m.param({ id: 'drip', label: 'Drip from burette', type: 'toggle', value: false });
  m.autoParams = ['base'];
  const phOf = (b) => { const eq = 25, d = b - eq; if (Math.abs(d) < 0.25) return 7; if (d < 0) return clamp(1 + Math.log10(eq / (eq - b)) * 1.6, 1, 6.6); return clamp(13 - Math.log10(25 / d) * 1.5, 7.4, 13); };
  m._ph = phOf;
  const col = new THREE.Color();
  m.update = (P, t, dt, st) => {
    if (P.drip && st && P.base < 50) { const nb = Math.min(50, P.base + dt * 2); st.params.base = nb; P.base = nb; }
    drop.visible = !!P.drip; drop.position.y = 1.3 - ((t * 1.5) % 1) * 0.9;
    const ph = phOf(P.base), i = clamp(Math.round(ph), 0, 14); col.set(PH_COL[i]).lerp(new THREE.Color(PH_COL[Math.min(14, i + 1)]), ph - Math.floor(ph) > 0.5 ? 0.3 : 0);
    bk.liquid.material.color.copy(col); bk.liquid.scale.y = 1 + P.base / 60; bk.liquid.position.y = -0.95 + (1.9 * 0.6 * bk.liquid.scale.y) / 2;
    ptr.position.set(0.6 + ph * 0.3, 2.62 + 0.35, -0.6); ptr.position.y = 2.0;
    const nH = Math.round(clamp((7 - ph) / 6, 0, 1) * NI), nO = Math.round(clamp((ph - 7) / 6, 0, 1) * NI), nW = Math.round(clamp(P.base / 25, 0, 1) * NI);
    const pos = (d, s) => { const r = 1.05; return [d[0] * r * 0.8 + Math.sin(t * 1.3 + d[3]) * 0.08, d[1] * r * 0.8 + Math.cos(t * 1.1 + d[3]) * 0.08, d[2] * r * 0.8 + Math.sin(t * 0.9 + d[3] * 2) * 0.08, s]; };
    for (let k = 0; k < NI; k++) { place(hI, k, ...pos(ID[k], k < nH ? 1 : 0)); place(oI, k, ...pos(ID[k + NI], k < nO ? 1 : 0)); place(wI, k, ...pos(ID[k + NI * 2], k < nW ? 1 : 0)); }
    hI.instanceMatrix.needsUpdate = oI.instanceMatrix.needsUpdate = wI.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => { const ph = phOf(P.base); return { title: `pH ≈ ${ph.toFixed(1)} · ${ph < 6.8 ? 'acidic' : ph > 7.2 ? 'basic' : 'neutral'}`, lines: ['NaOH + HCl → NaCl + H₂O (salt + water)', `${P.base.toFixed(1)} mL of base added · neutral at 25 mL`, ph < 3 ? 'Strong acid: like stomach acid (pH 1–2).' : ph < 6.8 ? 'Weak acid zone: like vinegar or lemon juice.' : ph <= 7.2 ? 'Neutral: like pure water. Blood is 7.4.' : 'Basic: like baking soda or milk of magnesia (antacid).'] }; };
  return m;
}

/* ================= IONIC BOND & NaCl LATTICE ================= */
export function ionicNaCl() {
  const m = createModel({ mode: 'transfer', view: [0.25, 0.45, 1], zoom: 0.95, floor: true, refit: true, autoRotate: false });
  const eM = M(0x58b6ff, { emissive: 0x58b6ff, emissiveIntensity: 1.3 }), ring = glow(0x3a6cff, 0.6, { transparent: true, opacity: 0.5 });
  const atom = (Z, x, col) => { const g = new THREE.Group(); g.position.x = x; g.add(sphere(0.3, M(col, { emissive: col, emissiveIntensity: 0.3, clearcoat: 1 }), 0, 0, 0, 24)); const es = [];
    shells(Z).forEach((n, i) => { const r = 0.7 + i * 0.5, tr = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 6, 80), ring); tr.rotation.x = Math.PI / 2; g.add(tr); for (let k = 0; k < n; k++) { const e = sphere(0.075, eM, 0, 0, 0, 12); g.add(e); es.push({ e, r, a: (k / n) * TAU, i }); } });
    g.userData.es = es; return g; };
  const na = atom(11, -2.2, 0xa05cff), cl = atom(17, 2.2, 0x3fe07a);
  m.part('na', 'Sodium atom (2, 8, 1)', 'Sodium has 1 electron in its outer shell. It loses it easily to get the stable octet of neon, becoming Na⁺.', na, { mode: 'transfer' });
  m.part('cl', 'Chlorine atom (2, 8, 7)', 'Chlorine needs 1 more electron for a full octet like argon. It gains the electron to become Cl⁻.', cl, { mode: 'transfer' });
  const jumper = sphere(0.1, glow(0xffd36b, 3), 0, 0, 0, 16); const jg = new THREE.Group(); jg.add(jumper);
  m.part('e', 'Transferred electron', 'The outer electron moves from Na to Cl. Opposite charges then attract strongly: this electrostatic force is the ionic bond.', jg, { mode: 'transfer' });
  const naLbl = label('Na', -2.2, 2.4, 0, 0.42), clLbl = label('Cl', 2.2, 2.4, 0, 0.42); na.add(naLbl); naLbl.position.set(0, 2.4, 0); cl.add(clLbl); clLbl.position.set(0, 2.4, 0);
  // lattice
  const lat = new THREE.Group(), naL = new THREE.Group(), clL = new THREE.Group(), n = 4, s = 0.62;
  const naMat = M(0xa05cff, { clearcoat: 1, roughness: 0.25, emissive: 0x30105a, emissiveIntensity: 0.4 }), clMat = M(0x3fe07a, { clearcoat: 1, roughness: 0.25, emissive: 0x0a3a1a, emissiveIntensity: 0.3 });
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) { const isNa = (x + y + z) % 2 === 0, p = V((x - 1.5) * s, (y - 1.5) * s + 1.0, (z - 1.5) * s); (isNa ? naL : clL).add(sphere(isNa ? 0.17 : 0.27, isNa ? naMat : clMat, p.x, p.y, p.z, 20)); }
  const lines = new THREE.Group(); const lm = glow(0x9fb6d8, 0.25, { transparent: true, opacity: 0.35 });
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { lines.add(cyl(V(-1.5 * s, (a - 1.5) * s + 1, (b - 1.5) * s), V(1.5 * s, (a - 1.5) * s + 1, (b - 1.5) * s), 0.008, lm, 6)); lines.add(cyl(V((a - 1.5) * s, -1.5 * s + 1, (b - 1.5) * s), V((a - 1.5) * s, 1.5 * s + 1, (b - 1.5) * s), 0.008, lm, 6)); lines.add(cyl(V((a - 1.5) * s, (b - 1.5) * s + 1, -1.5 * s), V((a - 1.5) * s, (b - 1.5) * s + 1, 1.5 * s), 0.008, lm, 6)); }
  lat.add(lines);
  m.part('naL', 'Na⁺ ions (small, purple)', 'Each Na⁺ is surrounded by 6 Cl⁻ ions. Ions are held by strong electrostatic forces in every direction.', naL, { mode: 'lattice', spread: 0.6 });
  m.part('clL', 'Cl⁻ ions (large, green)', 'Each Cl⁻ is surrounded by 6 Na⁺ ions. Cl⁻ is bigger because it has gained an electron.', clL, { mode: 'lattice', spread: 0.6 });
  m.part('lat', 'Crystal lattice', 'A giant regular 3D arrangement. That is why ionic compounds are hard, brittle solids with high melting points (NaCl: 801 °C). They conduct electricity only when molten or dissolved in water.', lat, { mode: 'lattice' });
  m.param({ id: 'mode', label: 'View', type: 'buttons', value: 'transfer', options: [['transfer', 'Electron transfer'], ['lattice', 'NaCl crystal']] });
  m.param({ id: 'p', label: 'Transfer progress', type: 'range', min: 0, max: 1, step: 0.01, value: 0.2 });
  m.param({ id: 'play', label: 'Play', type: 'toggle', value: true });
  m.autoParams = ['p'];
  const outerNa = () => na.userData.es.filter((o) => o.i === 2)[0];
  m.update = (P, t, dt, st) => {
    if (P.play && st && (P.mode || m.mode) === 'transfer') { const np = (P.p + dt * 0.18) % 1.25; st.params.p = Math.min(1, np); P.p = Math.min(1, np); if (np > 1.2) st.params.p = 0; }
    const p = P.p, pull = smooth(0.55, 1, p);
    na.position.x = -2.2 + pull * 0.6; cl.position.x = 2.2 - pull * 0.6;
    [na, cl].forEach((g) => g.userData.es.forEach((o) => { if (g === na && o.i === 2) return; const a = o.a + t * (0.9 / (o.i + 1)); o.e.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); }));
    const oe = outerNa(); oe.e.visible = false;
    const from = V(na.position.x + 1.7, 0, 0), to = V(cl.position.x - 1.7, 0, 0), u = smooth(0.1, 0.6, p);
    jumper.position.copy(from.lerp(to, u)).add(V(0, Math.sin(u * Math.PI) * 1.1, 0));
    if (u >= 1) { const a = t * 0.3 + Math.PI; jumper.position.set(cl.position.x + Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7); }
    naLbl.material.map.image && null;
    na.children[0].scale.setScalar(1 - pull * 0.25); cl.children[0].scale.setScalar(1 + pull * 0.2);
    lat.rotation.y = naL.rotation.y = clL.rotation.y = t * 0.15;
  };
  m.hud = (P) => (P.mode === 'lattice' ? { title: 'NaCl crystal lattice', lines: ['Na⁺ and Cl⁻ in a 1:1 ratio, each with 6 neighbours.', 'High melting point, soluble in water, insoluble in kerosene.', 'Conducts electricity when molten or in solution.'] }
    : { title: P.p < 0.6 ? 'Na (2,8,1)  +  Cl (2,8,7)' : 'Na⁺ (2,8)  +  Cl⁻ (2,8,8)  →  NaCl', lines: ['Na → Na⁺ + e⁻  (loses 1 electron)', 'Cl + e⁻ → Cl⁻  (gains 1 electron)', 'Both now have a stable octet. Opposite charges attract: ionic bond.'] });
  return m;
}

/* ================= RUSTING EXPERIMENT ================= */
export function rusting() {
  const m = createModel({ view: [0.1, 0.3, 1], zoom: 0.9, floor: true });
  const rack = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.15, 1.0), M(0x7a5a3a, { roughness: 0.7 })); rack.position.y = -1.3; m.add(rack);
  const X = [-1.8, 0, 1.8], nails = [], rustM = [];
  const tubes = X.map((x, i) => {
    const g = new THREE.Group(); g.position.x = x;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.4, 32, 1, true), glass(0xffffff, 0.25)));
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 12, 0, TAU, Math.PI / 2, Math.PI / 2), glass(0xffffff, 0.25)); bot.position.y = -1.2; g.add(bot);
    const nailM = metal(0xb8c0cc, { roughness: 0.35 }); rustM.push(nailM);
    const nail = new THREE.Group(); nail.add(cyl(V(0, -1.3, 0), V(0, 0.9, 0), 0.05, nailM)); const head = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 20), nailM); head.position.y = 0.92; nail.add(head); g.add(nail); nails.push(nail);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 0.35, 24), M(0xc8955a, { roughness: 0.8 })); cork.position.y = 1.35; g.add(cork); cork.visible = i > 0;
    if (i === 0) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 32), liquid(0x8fc8ff, 0.5)); w.position.y = -0.9; g.add(w); }
    if (i === 1) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.6, 32), liquid(0x8fc8ff, 0.5)); w.position.y = -0.65; g.add(w); const oil = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 32), liquid(0xf2c14e, 0.85)); oil.position.y = 0.25; g.add(oil); }
    if (i === 2) { const ca = new THREE.Group(), rr = mulberry(4); for (let k = 0; k < 40; k++) ca.add(sphere(0.07, M(0xf4f4f0, { roughness: 0.9 }), (rr() - 0.5) * 0.6, -1.4 + rr() * 0.4, (rr() - 0.5) * 0.6, 8)); g.add(ca); }
    g.add(label(['A', 'B', 'C'][i], 0, 1.9, 0, 0.4)); return g;
  });
  m.part('A', 'Tube A: air + water', 'The nail is in tap water with air above. It has both oxygen and moisture, so it RUSTS. Brown flaky hydrated iron(III) oxide forms.', tubes[0]);
  m.part('B', 'Tube B: boiled water + oil layer', 'Boiling removes dissolved air, and the oil layer stops air dissolving again. No oxygen → NO rust.', tubes[1]);
  m.part('C', 'Tube C: dry air (anhydrous CaCl₂)', 'Calcium chloride absorbs all the moisture. No water → NO rust.', tubes[2]);
  const flakes = swarm(80, 0.04, organicMat(0x9a4a1a), 6); tubes[0].add(flakes); flakes.userData.noFit = true; const fr = mulberry(9), FD = Array.from({ length: 80 }, () => [fr() * TAU, fr()]);
  m.param({ id: 'days', label: 'Days passed', type: 'range', min: 0, max: 7, step: 0.1, value: 3, unit: ' days' });
  m.param({ id: 'paint', label: 'Paint / galvanise nail A', type: 'toggle', value: false });
  const rust = new THREE.Color(0x8a3a14), steel = new THREE.Color(0xb8c0cc), zinc = new THREE.Color(0x9fb0c8);
  m.update = (P) => {
    const k = P.paint ? 0 : smooth(0, 6, P.days);
    rustM[0].color.copy(P.paint ? zinc : steel).lerp(rust, k); rustM[0].roughness = 0.35 + k * 0.6; rustM[0].metalness = 0.85 - k * 0.7;
    for (let i = 0; i < 80; i++) { const d = FD[i]; place(flakes, i, Math.cos(d[0]) * 0.06, -1.3 + d[1] * 2.1, Math.sin(d[0]) * 0.06, k * (d[1] < k ? 1 : 0)); }
    flakes.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => ({ title: `Day ${P.days.toFixed(1)}: ${P.paint ? 'protected nail stays shiny' : P.days > 1 ? 'nail A is rusting' : 'no change yet'}`, lines: ['4Fe + 3O₂ + xH₂O → 2Fe₂O₃·xH₂O (rust)', 'Rusting needs BOTH air (oxygen) and water.', 'Prevent it: paint, oil, grease, galvanise (zinc), chrome plate, alloy (stainless steel).'] });
  return m;
}

/* ================= CARBON COMPOUNDS ================= */
const CC = {
  methane: { f: 'CH₄', fam: 'Alkane (CₙH₂ₙ₊₂)', a: [['C', 0, 0, 0], ['H', 0.63, 0.63, 0.63], ['H', -0.63, -0.63, 0.63], ['H', -0.63, 0.63, -0.63], ['H', 0.63, -0.63, -0.63]], b: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  ethane: { f: 'C₂H₆', fam: 'Alkane: single bonds, saturated', a: [['C', -0.77, 0, 0], ['C', 0.77, 0, 0], ['H', -1.15, 1.0, 0], ['H', -1.15, -0.5, 0.87], ['H', -1.15, -0.5, -0.87], ['H', 1.15, -1.0, 0], ['H', 1.15, 0.5, 0.87], ['H', 1.15, 0.5, -0.87]], b: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7]] },
  ethene: { f: 'C₂H₄', fam: 'Alkene (CₙH₂ₙ): one C=C, unsaturated', a: [['C', -0.67, 0, 0], ['C', 0.67, 0, 0], ['H', -1.24, 0.93, 0], ['H', -1.24, -0.93, 0], ['H', 1.24, 0.93, 0], ['H', 1.24, -0.93, 0]], b: [[0, 1, 2], [0, 2], [0, 3], [1, 4], [1, 5]] },
  ethyne: { f: 'C₂H₂', fam: 'Alkyne (CₙH₂ₙ₋₂): one C≡C', a: [['C', -0.6, 0, 0], ['C', 0.6, 0, 0], ['H', -1.66, 0, 0], ['H', 1.66, 0, 0]], b: [[0, 1, 3], [0, 2], [1, 3]] },
  butane: { f: 'C₄H₁₀ (n-butane)', fam: 'Straight-chain isomer', a: [['C', -1.9, 0.3, 0], ['C', -0.65, -0.3, 0], ['C', 0.65, 0.3, 0], ['C', 1.9, -0.3, 0], ['H', -2.0, 1.4, 0], ['H', -2.4, -0.1, 0.9], ['H', -2.4, -0.1, -0.9], ['H', -0.6, -0.95, 0.9], ['H', -0.6, -0.95, -0.9], ['H', 0.6, 0.95, 0.9], ['H', 0.6, 0.95, -0.9], ['H', 2.0, -1.4, 0], ['H', 2.4, 0.1, 0.9], ['H', 2.4, 0.1, -0.9]], b: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8], [2, 9], [2, 10], [3, 11], [3, 12], [3, 13]] },
  isobutane: { f: 'C₄H₁₀ (isobutane)', fam: 'Branched-chain isomer: same formula, different structure', a: [['C', 0, 0.2, 0], ['C', 0, 1.7, 0], ['C', 1.3, -0.5, 0.4], ['C', -1.3, -0.5, 0.4], ['H', 0, -0.1, -1.05], ['H', 0.95, 2.1, 0.2], ['H', -0.95, 2.1, 0.2], ['H', 0, 2.0, -1.0], ['H', 2.15, 0.15, 0.4], ['H', 1.4, -1.2, -0.4], ['H', 1.3, -1.1, 1.3], ['H', -2.15, 0.15, 0.4], ['H', -1.4, -1.2, -0.4], ['H', -1.3, -1.1, 1.3]], b: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7], [2, 8], [2, 9], [2, 10], [3, 11], [3, 12], [3, 13]] },
  benzene: { f: 'C₆H₆', fam: 'Benzene: ring of 6 C with alternate double bonds', a: [...Array.from({ length: 6 }, (_, i) => ['C', Math.cos((i * TAU) / 6) * 1.4, Math.sin((i * TAU) / 6) * 1.4, 0]), ...Array.from({ length: 6 }, (_, i) => ['H', Math.cos((i * TAU) / 6) * 2.45, Math.sin((i * TAU) / 6) * 2.45, 0])], b: [[0, 1, 2], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0], [0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]] },
  ethanol: { f: 'C₂H₅OH', fam: 'Alcohol: functional group –OH', a: [['C', -1.2, 0, 0], ['C', 0.3, 0, 0], ['O', 0.9, 1.2, 0], ['H', 1.85, 1.15, 0], ['H', -1.6, 1.0, 0], ['H', -1.6, -0.5, 0.87], ['H', -1.6, -0.5, -0.87], ['H', 0.7, -0.5, 0.87], ['H', 0.7, -0.5, -0.87]], b: [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]] },
};
export function carbonCompounds() {
  const m = createModel({ mode: 'methane', view: [0.2, 0.3, 1], zoom: 1.3, floor: true, refit: true, autoRotate: true });
  const col = { C: [0x30343e, 0.38], H: [0xf4f7ff, 0.24], O: [0xff4a4a, 0.36] };
  const bondM = M(0xdfe6f2, { roughness: 0.25, metalness: 0.3, clearcoat: 1 }), dblM = M(0xffd36b, { roughness: 0.25, metalness: 0.2, clearcoat: 1, emissive: 0x4a3000, emissiveIntensity: 0.5 });
  Object.entries(CC).forEach(([k, mol]) => {
    const cG = new THREE.Group(), hG = new THREE.Group(), oG = new THREE.Group(), bG = new THREE.Group();
    mol.a.forEach(([el, x, y, z]) => (el === 'C' ? cG : el === 'H' ? hG : oG).add(sphere(col[el][1], M(col[el][0], { clearcoat: 1, roughness: 0.22 }), x, y, z, 28)));
    mol.b.forEach(([a, b, o = 1]) => { const pa = V(...mol.a[a].slice(1)), pb = V(...mol.a[b].slice(1)), d = pb.clone().sub(pa).normalize(), side = Math.abs(d.z) < 0.9 ? V(0, 0, 1).cross(d).normalize() : V(1, 0, 0).cross(d).normalize();
      for (let q = 0; q < o; q++) { const off = side.clone().multiplyScalar((q - (o - 1) / 2) * 0.16); bG.add(cyl(pa.clone().add(off), pb.clone().add(off), 0.055, o > 1 ? dblM : bondM, 12)); } });
    m.part(k + 'C', 'Carbon atoms', 'Carbon has valency 4 (2, 4). It shares electrons to form 4 covalent bonds. Catenation: carbon atoms link to each other in long chains, branches and rings.', cG, { mode: k });
    m.part(k + 'H', 'Hydrogen atoms', 'Each H forms one single covalent bond.', hG, { mode: k });
    if (oG.children.length) m.part(k + 'O', 'Oxygen (in –OH group)', 'The hydroxyl group –OH makes this an alcohol. Functional groups give a compound its chemical properties.', oG, { mode: k });
    m.part(k + 'B', 'Covalent bonds', 'White = single bond (one shared pair). Gold = double or triple bonds (two or three shared pairs). Compounds with double/triple bonds are unsaturated.', bG, { mode: k });
  });
  m.param({ id: 'mode', label: 'Compound', type: 'buttons', value: 'methane', options: Object.keys(CC).map((k) => [k, k[0].toUpperCase() + k.slice(1)]) });
  m.hud = (P) => { const c = CC[P.mode || 'methane']; return { title: c.f, lines: [c.fam, P.mode === 'butane' || P.mode === 'isobutane' ? 'Structural isomers: same molecular formula C₄H₁₀, different arrangement.' : 'Homologous series members differ by –CH₂– (14 u).', 'Covalent compounds: low melting points, poor conductors of electricity.'] }; };
  return m;
}
