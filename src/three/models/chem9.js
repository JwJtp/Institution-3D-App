// Class 9 Chemistry (NCERT Exploration 2026–27): atoms, molecules, mixtures.
import * as THREE from 'three';
import { createModel, organicMat, M, glow, glass, sphere, cyl, V, TAU, clamp, smooth, mulberry, tubeAlong } from '../kit.js';
import { label, wideLabel, swarm, place, beaker, liquid, metal, plastic, beam, ray } from './scikit.js';

export const ELEMENTS = [
  null,
  ['H', 'Hydrogen', 1], ['He', 'Helium', 4], ['Li', 'Lithium', 7], ['Be', 'Beryllium', 9], ['B', 'Boron', 11],
  ['C', 'Carbon', 12], ['N', 'Nitrogen', 14], ['O', 'Oxygen', 16], ['F', 'Fluorine', 19], ['Ne', 'Neon', 20],
  ['Na', 'Sodium', 23], ['Mg', 'Magnesium', 24], ['Al', 'Aluminium', 27], ['Si', 'Silicon', 28], ['P', 'Phosphorus', 31],
  ['S', 'Sulphur', 32], ['Cl', 'Chlorine', 35], ['Ar', 'Argon', 40], ['K', 'Potassium', 39], ['Ca', 'Calcium', 40],
];
export function shells(n) { const caps = [2, 8, 8, 2], out = []; for (const c of caps) { if (n <= 0) break; out.push(Math.min(c, n)); n -= c; } return out; }
export function valencyOf(z) { const s = shells(z), last = s[s.length - 1]; if (z === 2 || last === 8) return 0; return last <= 4 ? last : 8 - last; }

const PROTON = 0xff5a6e, NEUTRON = 0xb8c2d6, ELECTRON = 0x58b6ff;

/** Packs n spheres into a tight ball (nucleus). */
function nucleusBall(protons, neutrons, r = 0.17, seed = 3) {
  const g = new THREE.Group(), rnd = mulberry(seed), n = protons + neutrons;
  const pm = M(PROTON, { roughness: 0.3, clearcoat: 1, emissive: 0x501018, emissiveIntensity: 0.4 }), nm = M(NEUTRON, { roughness: 0.35, clearcoat: 1 });
  const R = r * Math.cbrt(n) * 0.95, types = [];
  for (let i = 0; i < n; i++) types.push(i < protons ? 1 : 0);
  types.sort(() => rnd() - 0.5);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, rr = Math.sqrt(1 - y * y), a = i * 2.399963;
    const k = n === 1 ? 0 : R * Math.cbrt((i + 1) / n);
    g.add(sphere(r, types[i] ? pm : nm, Math.cos(a) * rr * k, y * k, Math.sin(a) * rr * k, 20));
  }
  return g;
}

/* ================= ATOMIC MODELS: Thomson → Rutherford → Bohr ================= */
export function atomModels() {
  const m = createModel({ mode: 'thomson', view: [0.2, 0.45, 1], zoom: 0.95, floor: true, refit: true });
  // Thomson plum pudding
  const pud = sphere(1.7, glass(0xff7aa8, 0.35, { emissive: 0x401020, emissiveIntensity: 0.4 }), 0, 0, 0, 64);
  m.part('t_sphere', 'Sphere of positive charge', 'J.J. Thomson (1904) imagined the atom as a sphere of positive charge, like a Christmas pudding or a watermelon.', pud, { mode: 'thomson', back: true });
  const plums = new THREE.Group(), rnd = mulberry(7), em = M(ELECTRON, { emissive: ELECTRON, emissiveIntensity: 0.8, clearcoat: 1 });
  for (let i = 0; i < 18; i++) { const v = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(0.4 + rnd() * 1.05); plums.add(sphere(0.14, em, v.x, v.y, v.z, 18)); }
  m.part('t_e', 'Embedded electrons', 'Negative electrons are stuck in the positive sphere like seeds in a watermelon. The positive and negative charges are equal, so the atom is neutral. This model could not explain the gold foil result.', plums, { mode: 'thomson' });
  // Rutherford gold foil
  const foil = new THREE.Group();
  const goldM = metal(0xf2c14e, { roughness: 0.2, emissive: 0x3a2800, emissiveIntensity: 0.3 });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.4, 3.4), glass(0xf6cf6a, 0.25, { emissive: 0x6a4a00, emissiveIntensity: 0.4 }));
  foil.add(sheet);
  const nuclei = [];
  for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) { const n = sphere(0.06, goldM, 0, y * 0.48, z * 0.48, 12); foil.add(n); nuclei.push(n.position); }
  m.part('r_foil', 'Gold foil (1000 atoms thick)', 'Rutherford fired fast alpha particles at a very thin gold foil. Each gold dot here is a tiny, heavy, positive nucleus. Most of the atom is empty space.', foil, { mode: 'rutherford' });
  const src = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), metal(0x5a6274)); box.position.set(-4.2, 0, 0); src.add(box);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.6, 20), metal(0x8892a8)); nozzle.rotation.z = Math.PI / 2; nozzle.position.set(-3.5, 0, 0); src.add(nozzle);
  m.part('r_src', 'Alpha source (radium) in lead box', 'Radium gives out alpha particles: helium nuclei with charge +2 and mass 4 u. The lead box lets them out in one narrow beam.', src, { mode: 'rutherford' });
  const screen = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 3.2, 64, 1, true, -Math.PI * 0.95, Math.PI * 1.9), glass(0x7dffc8, 0.06, { emissive: 0x0a3a2a, emissiveIntensity: 0.25 }));
  screen.rotation.y = Math.PI / 2;
  m.part('r_screen', 'Zinc sulphide screen', 'A circular screen that flashes where an alpha particle hits it. Rutherford counted the flashes to see where the particles went.', screen, { mode: 'rutherford', back: true });
  const NA = 60, alphas = swarm(NA, 0.07, glow(0xffd36b, 2.2)); m.group.add(alphas);
  const flashes = swarm(NA, 0.09, glow(0x7dffc8, 3)); m.group.add(flashes); alphas.visible = flashes.visible = false;
  const aRnd = mulberry(11), A = [];
  for (let i = 0; i < NA; i++) {
    const y = (aRnd() - 0.5) * 0.5, z = (aRnd() - 0.5) * 0.5, b = Math.hypot(y, z), roll = aRnd();
    // most go straight; a few deflect; ~1 in 20 bounce back (exaggerated so you can see it)
    const theta = roll < 0.05 ? Math.PI * (0.75 + aRnd() * 0.2) : roll < 0.2 ? 0.3 + aRnd() * 1.1 : aRnd() * 0.04;
    const phi = Math.atan2(z, y) || aRnd() * TAU;
    A.push({ y0: y, z0: z, theta, phi, off: aRnd(), b });
  }
  // Bohr model of sodium (2, 8, 1)
  const bohr = new THREE.Group(), nuc = nucleusBall(11, 12, 0.13, 5); bohr.add(nuc);
  m.part('b_nuc', 'Nucleus (11 p⁺, 12 n)', 'Rutherford found that all the positive charge and almost all the mass sit in a tiny central nucleus. Sodium has 11 protons and 12 neutrons.', bohr, { mode: 'bohr' });
  const orbitM = glow(0x3a6cff, 0.7, { transparent: true, opacity: 0.55 }), bohrE = [];
  const sh = [2, 8, 1], names = ['K', 'L', 'M'];
  sh.forEach((cnt, i) => {
    const r = 1.0 + i * 0.85, ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 128), orbitM); ring.rotation.x = Math.PI / 2;
    const g = new THREE.Group(); g.add(ring); g.add(label(names[i] + ' shell', r + 0.15, 0.25, 0, 0.26, '#9fc0ff'));
    const es = []; for (let k = 0; k < cnt; k++) { const e = sphere(0.1, M(ELECTRON, { emissive: ELECTRON, emissiveIntensity: 1.2 }), 0, 0, 0, 16); g.add(e); es.push(e); }
    bohrE.push({ r, es, speed: 1.4 / (i + 1) });
    m.part('b_' + names[i], `${names[i]} shell (n = ${i + 1}): ${cnt} electron${cnt > 1 ? 's' : ''}`, `Bohr (1913) said electrons move only in fixed orbits called shells or energy levels. Shell n can hold at most 2n² electrons: K = 2, L = 8, M = 18 (but the outermost shell holds at most 8).`, g, { mode: 'bohr' });
  });
  m.param({ id: 'mode', label: 'Atomic model', type: 'buttons', value: 'thomson', options: [['thomson', 'Thomson'], ['rutherford', 'Rutherford'], ['bohr', 'Bohr']] });
  m.param({ id: 'speed', label: 'Animation speed', type: 'range', min: 0.2, max: 2, step: 0.1, value: 1, unit: '×' });
  let tt = 0; const tmp = V();
  m.update = (P, t, dt) => {
    tt += dt * (P.speed || 1); const mode = P.mode || m.mode;
    plums.children.forEach((e, i) => { e.position.y += Math.sin(tt * 2 + i) * 0.0015; });
    pud.rotation.y = tt * 0.1; plums.rotation.y = tt * 0.1;
    const show = mode === 'rutherford'; alphas.visible = show; flashes.visible = show;
    if (show) {
      A.forEach((a, i) => {
        const u = (tt * 0.35 + a.off) % 1, x = -3.2 + u * 7.0;
        let px, py, pz;
        if (x < 0) { px = x; py = a.y0; pz = a.z0; }
        else { const d = x, dirx = Math.cos(a.theta), diry = Math.sin(a.theta); px = dirx * d; py = a.y0 + diry * d * Math.cos(a.phi); pz = a.z0 + diry * d * Math.sin(a.phi); }
        tmp.set(px, py, pz); const far = tmp.length() > 3.55;
        place(alphas, i, px, py, pz, far ? 0 : 1);
        place(flashes, i, px, py, pz, far ? 1.2 : 0);
      });
      alphas.instanceMatrix.needsUpdate = true; flashes.instanceMatrix.needsUpdate = true;
    }
    bohrE.forEach((o) => o.es.forEach((e, k) => { const a = tt * o.speed + (k / o.es.length) * TAU; e.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); }));
    nuc.rotation.y = tt * 0.3;
  };
  m.hud = (P) => (P.mode === 'thomson' ? { title: 'Thomson model (1904)', lines: ['Positive sphere with electrons embedded.', 'Problem: could not explain why some alpha particles bounced back.'] }
    : P.mode === 'rutherford' ? { title: 'Gold foil experiment (1911)', lines: ['Most α particles pass straight → atom is mostly empty space.', 'A few deflect → positive charge is concentrated.', 'About 1 in 12,000 bounce back → a tiny, dense nucleus.'] }
      : { title: 'Bohr model: Sodium 2, 8, 1', lines: ['Electrons revolve in fixed shells without losing energy.', 'Max electrons in shell n = 2n².', 'Valence electrons: 1 → valency 1.'] });
  return m;
}

/* ================= ATOM BUILDER: electrons, valency, isotopes, ions ================= */
export function atomBuilder() {
  const m = createModel({ view: [0.15, 0.55, 1], zoom: 1.0, floor: true });
  const root = new THREE.Group(); m.add(root);
  const nucG = new THREE.Group(); const shellG = new THREE.Group(); root.add(nucG, shellG);
  m.part('nuc', 'Nucleus', 'Holds protons (red, +1 charge, 1 u) and neutrons (grey, no charge, 1 u). Atomic number Z = number of protons. Mass number A = protons + neutrons.', nucG);
  m.part('shells', 'Electron shells', 'Electrons (blue, −1 charge, ~1/1840 u) fill shells in order K, L, M, N. 2n² rule, outermost shell max 8. The electrons in the outermost shell are valence electrons.', shellG);
  const em = M(ELECTRON, { emissive: ELECTRON, emissiveIntensity: 1.3 }), ringM = glow(0x3a6cff, 0.6, { transparent: true, opacity: 0.5 }), holeM = glass(0x8fb4ff, 0.25);
  const nameS = new THREE.Group(); root.add(nameS);
  let key = '', E = [];
  const build = (Z, N, ch) => {
    nucG.clear(); shellG.clear(); nameS.clear(); E = [];
    nucG.add(nucleusBall(Z, N, 0.12, Z * 7 + N));
    const ne = Math.max(0, Z - ch), s = shells(ne), caps = [2, 8, 8, 2];
    caps.slice(0, Math.max(s.length, 1)).forEach((cap, i) => {
      const r = 0.9 + i * 0.75, ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 128), ringM); ring.rotation.x = Math.PI / 2; shellG.add(ring);
      const cnt = s[i] || 0;
      for (let k = 0; k < cap && i < s.length; k++) {
        const a = (k / cap) * TAU, filled = k < cnt;
        const e = sphere(filled ? 0.1 : 0.06, filled ? em : holeM, Math.cos(a) * r, 0, Math.sin(a) * r, 14); shellG.add(e);
        if (filled) E.push({ e, r, a0: a, w: 0.8 / (i + 1), outer: i === s.length - 1 });
      }
    });
    const el = ELEMENTS[Z]; nameS.add(label(el[0], 0, 1.0 + 0.75 * s.length + 0.35, 0, 0.6, '#ffffff'));
  };
  build(11, 12, 0); key = '11/12/0';
  m.param({ id: 'z', label: 'Protons (atomic number Z)', type: 'range', min: 1, max: 20, step: 1, value: 11 });
  m.param({ id: 'n', label: 'Extra / fewer neutrons (isotope)', type: 'range', min: -2, max: 3, step: 1, value: 0 });
  m.param({ id: 'ion', label: 'Electrons lost (+) or gained (−)', type: 'range', min: -3, max: 3, step: 1, value: 0 });
  m.param({ id: 'spin', label: 'Electrons moving', type: 'toggle', value: true });
  let tt = 0;
  m.update = (P, t, dt) => {
    const Z = P.z | 0, ch = clamp(P.ion | 0, -3, Math.min(3, Z)), Nn = Math.max(0, Math.round(ELEMENTS[Z][2] - Z) + (P.n | 0));
    const k = `${Z}/${Nn}/${ch}`; if (k !== key) { key = k; build(Z, Nn, ch); }
    if (P.spin) tt += dt;
    E.forEach((o) => { const a = o.a0 + tt * o.w; o.e.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); o.e.scale.setScalar(o.outer ? 1 + 0.15 * Math.sin(t * 4) : 1); });
    nucG.rotation.y = t * 0.2;
  };
  m.hud = (P) => {
    const Z = P.z | 0, el = ELEMENTS[Z], ch = clamp(P.ion | 0, -3, Math.min(3, Z)), Nn = Math.max(0, Math.round(el[2] - Z) + (P.n | 0)), ne = Math.max(0, Z - ch);
    const s = shells(ne), A = Z + Nn, chs = ch === 0 ? 'neutral atom' : (ch > 0 ? `ion ${el[0]}${ch > 1 ? ch : ''}⁺ (cation)` : `ion ${el[0]}${-ch > 1 ? -ch : ''}⁻ (anion)`);
    return { title: `${el[1]}-${A}  (${el[0]})`, lines: [`Z = ${Z} protons · N = ${Nn} neutrons · A = ${A}`, `${ne} electrons → configuration ${s.join(', ')} · ${chs}`, `Valency of ${el[1]} = ${valencyOf(Z)}${(P.n | 0) !== 0 ? ' · this is an isotope (same Z, different A)' : ''}`] };
  };
  return m;
}

/* ================= MOLECULE BUILDER ================= */
const CPK = { H: [0xf4f7ff, 0.28], C: [0x3a3f4a, 0.42], O: [0xff4a4a, 0.4], N: [0x4a74ff, 0.4], Cl: [0x3fe07a, 0.5], Na: [0xa05cff, 0.5], S: [0xffd84a, 0.5] };
const MASS = { H: 1, C: 12, O: 16, N: 14, Cl: 35.5, Na: 23, S: 32 };
const MOLS = {
  H2O: { name: 'Water', atoms: [['O', 0, 0, 0], ['H', 0.76, -0.59, 0], ['H', -0.76, -0.59, 0]], bonds: [[0, 1], [0, 2]], note: 'Bent shape, 104.5°. Each H shares one electron pair with O.' },
  CO2: { name: 'Carbon dioxide', atoms: [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]], note: 'Linear, 180°. Two C=O double bonds.' },
  NH3: { name: 'Ammonia', atoms: [['N', 0, 0.12, 0], ['H', 0.94, -0.26, 0], ['H', -0.47, -0.26, 0.81], ['H', -0.47, -0.26, -0.81]], bonds: [[0, 1], [0, 2], [0, 3]], note: 'Pyramid shape. One lone pair on nitrogen.' },
  CH4: { name: 'Methane', atoms: [['C', 0, 0, 0], ['H', 0.63, 0.63, 0.63], ['H', -0.63, -0.63, 0.63], ['H', -0.63, 0.63, -0.63], ['H', 0.63, -0.63, -0.63]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]], note: 'Tetrahedron, 109.5°. Main gas in CNG and biogas.' },
  O2: { name: 'Oxygen', atoms: [['O', 0.6, 0, 0], ['O', -0.6, 0, 0]], bonds: [[0, 1, 2]], note: 'Diatomic. One O=O double bond.' },
  HCl: { name: 'Hydrogen chloride', atoms: [['Cl', 0.3, 0, 0], ['H', -0.97, 0, 0]], bonds: [[0, 1]], note: 'Polar molecule. Dissolves in water to give hydrochloric acid.' },
  H2SO4: { name: 'Sulphuric acid', atoms: [['S', 0, 0, 0], ['O', 0.9, 0.9, 0], ['O', -0.9, 0.9, 0], ['O', 0.9, -0.9, 0.3], ['O', -0.9, -0.9, -0.3], ['H', 1.6, -1.2, 0.6], ['H', -1.6, -1.2, -0.6]], bonds: [[0, 1, 2], [0, 2, 2], [0, 3], [0, 4], [3, 5], [4, 6]], note: 'Polyatomic: H₂ + sulphate ion SO₄²⁻.' },
};
export const formulaOf = (k) => k.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
export function massOf(k) { return MOLS[k].atoms.reduce((s, a) => s + MASS[a[0]], 0); }
export function molecules() {
  const m = createModel({ mode: 'H2O', view: [0.3, 0.3, 1], zoom: 1.5, floor: true, autoRotate: true, refit: true });
  const bondM = M(0xdfe6f2, { roughness: 0.25, metalness: 0.3, clearcoat: 1 });
  Object.entries(MOLS).forEach(([k, mol]) => {
    const byEl = {};
    mol.atoms.forEach(([el, x, y, z]) => { (byEl[el] = byEl[el] || new THREE.Group()).add(sphere(CPK[el][1], M(CPK[el][0], { clearcoat: 1, roughness: 0.25, emissive: CPK[el][0], emissiveIntensity: 0.06 }), x * 1.25, y * 1.25, z * 1.25, 32)); });
    const bonds = new THREE.Group();
    mol.bonds.forEach(([a, b, order = 1]) => {
      const pa = V(...mol.atoms[a].slice(1)).multiplyScalar(1.25), pb = V(...mol.atoms[b].slice(1)).multiplyScalar(1.25);
      const d = pb.clone().sub(pa).normalize(), side = Math.abs(d.y) < 0.9 ? V(0, 1, 0).cross(d).normalize() : V(1, 0, 0).cross(d).normalize();
      for (let o = 0; o < order; o++) { const off = side.clone().multiplyScalar((o - (order - 1) / 2) * 0.17); bonds.add(cyl(pa.clone().add(off), pb.clone().add(off), 0.065, bondM, 14)); }
    });
    m.part(k + '_b', 'Covalent bonds', `Each stick is a shared pair of electrons. ${mol.note}`, bonds, { mode: k });
    Object.entries(byEl).forEach(([el, g]) => {
      const cnt = g.children.length, nm = { H: 'Hydrogen', C: 'Carbon', O: 'Oxygen', N: 'Nitrogen', Cl: 'Chlorine', S: 'Sulphur', Na: 'Sodium' }[el];
      m.part(k + '_' + el, `${nm} atom${cnt > 1 ? 's' : ''} × ${cnt}`, `${nm} (${el}), atomic mass ${MASS[el]} u. ${cnt} × ${MASS[el]} = ${cnt * MASS[el]} u in ${mol.name}.`, g, { mode: k });
    });
  });
  m.param({ id: 'mode', label: 'Molecule', type: 'buttons', value: 'H2O', options: Object.keys(MOLS).map((k) => [k, formulaOf(k)]) });
  m.hud = (P) => { const k = P.mode || 'H2O', mol = MOLS[k], cnt = {}; mol.atoms.forEach((a) => { cnt[a[0]] = (cnt[a[0]] || 0) + 1; });
    return { title: `${formulaOf(k)} · ${mol.name}`, lines: [`Molecular mass = ${Object.entries(cnt).map(([e, n]) => `${n}×${MASS[e]}`).join(' + ')} = ${massOf(k)} u`, `1 mole = ${massOf(k)} g = 6.022 × 10²³ molecules`, mol.note] }; };
  return m;
}

/* ================= SOLUTION vs COLLOID vs SUSPENSION + TYNDALL ================= */
export function colloids() {
  const m = createModel({ view: [0.15, 0.3, 1], zoom: 0.9, floor: true });
  const X = [-2.3, 0, 2.3], cols = [0x9fd8ff, 0xf3efe6, 0xc9b28a], ops = [0.3, 0.55, 0.45];
  const names = [['sol', 'True solution (salt water)', 'Particles smaller than 1 nm. Transparent, does not scatter light, does not settle, passes through filter paper. Homogeneous.'],
    ['col', 'Colloid (milk / starch in water)', 'Particles 1–1000 nm. Looks uniform but is heterogeneous. Scatters light (Tyndall effect). Does not settle. Particles move in zig-zag Brownian motion.'],
    ['sus', 'Suspension (chalk in water)', 'Particles bigger than 1000 nm, visible to the eye. Opaque, scatters light, settles on standing, can be filtered.']];
  const parts = [];
  X.forEach((x, i) => {
    const b = beaker(0.8, 1.9, cols[i], 0.75); b.g.position.set(x, 0, 0); b.liquid.material.opacity = ops[i];
    m.part(names[i][0], names[i][1], names[i][2], b.g, { back: true });
    m.add(label(['Solution', 'Colloid', 'Suspension'][i], x, 1.35, 0, 0.34)); parts.push(b);
  });
  // particles
  const rnd = mulberry(4), NC = 260, NS = 90;
  const cP = swarm(NC, 0.025, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), 6); m.group.add(cP);
  const sP = swarm(NS, 0.06, organicMat(0xd8d2c4), 8); m.group.add(sP);
  const cD = Array.from({ length: NC }, () => [rnd() * 1.4 - 0.7, rnd(), rnd() * 1.4 - 0.7, rnd() * 10]);
  const sD = Array.from({ length: NS }, () => [rnd() * 1.3 - 0.65, rnd(), rnd() * 1.3 - 0.65, 0.5 + rnd() * 0.5]);
  // laser
  const laser = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.9, 24), metal(0x2a2f3a)); body.rotation.z = Math.PI / 2; body.position.set(-4.0, -0.1, 0); laser.add(body);
  m.part('laser', 'Torch / laser beam', 'Shine a beam through each beaker. The path of light is visible only where particles are big enough to scatter it: this is the Tyndall effect, also seen when sunlight enters a dusty room or a forest.', laser);
  const seg = (a, b, k) => { const c = cyl(V(a, -0.1, 0), V(b, -0.1, 0), 0.03, glow(0xff3048, k, { transparent: true, opacity: 0.9 })); m.add(c); return c; };
  const beams = [seg(-3.55, -3.12, 2.4), seg(-3.12, -1.5, 0.05), seg(-1.5, -0.78, 2.4), seg(-0.78, 0.78, 2.6), seg(0.78, 1.5, 2.4), seg(1.5, 3.1, 2.2)];
  beams[1].material.opacity = 0.05; // invisible in solution
  m.param({ id: 'laser', label: 'Shine the beam', type: 'toggle', value: true });
  m.param({ id: 'time', label: 'Leave to stand (minutes)', type: 'range', min: 0, max: 60, step: 1, value: 2, unit: ' min' });
  m.param({ id: 'filter', label: 'Pass through filter paper', type: 'toggle', value: false });
  m.update = (P, t) => {
    beams.forEach((b) => (b.visible = !!P.laser)); laser.children[0].material.emissiveIntensity = P.laser ? 0.5 : 0;
    const settle = smooth(0, 40, P.time);
    for (let i = 0; i < NC; i++) { const d = cD[i]; place(cP, i, d[0] + 0.05 * Math.sin(t * 3 + d[3]), -0.85 + d[1] * 1.35 + 0.04 * Math.cos(t * 2.3 + d[3] * 2), d[2] + 0.05 * Math.sin(t * 2.7 + d[3] * 3), 1); }
    cP.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NS; i++) { const d = sD[i], y = -0.85 + d[1] * 1.35, ys = -0.88 + d[1] * 0.12; place(sP, i, X[2] + d[0], P.filter ? 1.6 + d[1] * 0.1 : y + (ys - y) * Math.min(1, settle * d[3] * 1.6), d[2], 1); }
    sP.instanceMatrix.needsUpdate = true;
    parts[2].liquid.material.opacity = 0.45 - 0.3 * Math.min(1, settle) - (P.filter ? 0.15 : 0);
    beams[5].material.emissiveIntensity = 2.2 * (1 - 0.7 * settle);
    cP.position.x = 0; cP.position.y = 0;
  };
  m.hud = (P) => ({ title: 'Tyndall effect', lines: ['Solution: beam invisible · Colloid: beam clearly visible · Suspension: visible until particles settle.', `After ${P.time} min the suspension has ${P.time > 25 ? 'settled at the bottom' : 'started settling'}; the colloid never settles.`, P.filter ? 'Filter paper traps only the suspension particles.' : 'Particle size: solution < 1 nm < colloid < 1000 nm < suspension.'] });
  return m;
}

/* ================= SEPARATION LAB ================= */
export function separation() {
  const m = createModel({ mode: 'distil', view: [0.2, 0.3, 1], zoom: 0.95, floor: true, refit: true });
  // --- distillation ---
  const fl = new THREE.Group();
  const bulb = sphere(0.75, glass(0xcfe8ff, 0.22), -2.4, 0, 0, 40); fl.add(bulb);
  const liq = sphere(0.68, liquid(0x5aa0ff, 0.55), -2.4, -0.25, 0, 32); liq.scale.y = 0.55; fl.add(liq);
  fl.add(cyl(V(-2.4, 0.7, 0), V(-2.4, 1.6, 0), 0.13, glass(0xcfe8ff, 0.25)));
  const therm = cyl(V(-2.4, 1.9, 0), V(-2.4, 0.9, 0), 0.03, glass(0xffffff, 0.6)); fl.add(therm); fl.add(sphere(0.05, glow(0xff4040, 1.5), -2.4, 0.9, 0));
  m.part('d_flask', 'Distillation flask (acetone + water)', 'The mixture is heated. Acetone boils at 56 °C, water at 100 °C, so acetone vaporises first. Use distillation when two miscible liquids boil more than 25 °C apart.', fl, { mode: 'distil' });
  const burner = new THREE.Group(); burner.add(cyl(V(-2.4, -1.75, 0), V(-2.4, -1.1, 0), 0.12, metal(0x8892a8)));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 20), glow(0x4f8cff, 2.5, { transparent: true, opacity: 0.85 })); flame.position.set(-2.4, -0.85, 0); burner.add(flame);
  m.part('d_burner', 'Burner', 'Heats the mixture gently and steadily. The thermometer bulb sits at the side arm so it reads the temperature of the vapour leaving.', burner, { mode: 'distil' });
  const cond = new THREE.Group();
  const a = V(-2.4, 1.45, 0), b = V(1.4, 0.2, 0);
  cond.add(cyl(a, b, 0.07, glass(0xcfe8ff, 0.4))); cond.add(cyl(a.clone().lerp(b, 0.25), a.clone().lerp(b, 0.92), 0.22, glass(0x7fd0ff, 0.18)));
  m.part('d_cond', 'Condenser (Liebig)', 'Cold water flows in the outer jacket. The hot vapour in the inner tube cools and condenses back into liquid.', cond, { mode: 'distil' });
  const rec = beaker(0.5, 0.9, 0xbfe0ff, 0.05); rec.g.position.set(1.6, -0.55, 0);
  m.part('d_rec', 'Receiver (pure acetone)', 'The condensed liquid, called the distillate, collects here. Water is left behind in the flask.', rec.g, { mode: 'distil' });
  const vap = swarm(40, 0.045, glow(0xc8e4ff, 1.4), 6); m.group.add(vap); vap.userData.noFit = true;
  // --- chromatography ---
  const ch = new THREE.Group();
  const jar = beaker(0.9, 2.6, 0x9fd8ff, 0.12); ch.add(jar.g);
  m.part('c_jar', 'Jar with water (solvent)', 'Water rises up the paper by capillary action and carries the dyes with it.', ch, { mode: 'chrom', back: true });
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.3, 0.02), M(0xf8f6ef, { roughness: 0.9, clearcoat: 0, sheen: 0 })); paper.position.y = 0.05;
  const wet = new THREE.Mesh(new THREE.BoxGeometry(0.91, 1, 0.025), M(0xbcd8f0, { roughness: 0.9, clearcoat: 0, transparent: true, opacity: 0.6, sheen: 0 })); wet.position.y = -1.1;
  const pg = new THREE.Group(); pg.add(paper, wet); m.part('c_paper', 'Filter paper strip', 'A spot of black ink is put 3 cm from the bottom, above the water level. As water rises, the dyes travel different distances.', pg, { mode: 'chrom' });
  const dyes = new THREE.Group(), dyeCols = [0x2f5bff, 0xff3b6b, 0xffd23f, 0x3fd08a], dyeSpeed = [0.92, 0.7, 0.48, 0.25], dyeMesh = [];
  dyeCols.forEach((c) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), M(c, { roughness: 0.8, clearcoat: 0, sheen: 0 })); d.scale.set(1, 0.6, 0.12); dyes.add(d); dyeMesh.push(d); });
  m.part('c_dyes', 'Separated dyes', 'The dye that is more soluble in water rises faster and goes higher. Black ink is a mixture of several coloured dyes. Used to detect drugs in blood and to separate pigments of a flower.', dyes, { mode: 'chrom' });
  // --- centrifuge ---
  const cf = new THREE.Group(); const rotor = new THREE.Group(); cf.add(rotor);
  const baseC = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.6, 48), plastic(0x3a4458)); baseC.position.y = -0.9; cf.add(baseC);
  const tubes = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(), tube = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 1.0, 20), glass(0xffffff, 0.35));
    const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.3, 20), M(0xfff5d6, { roughness: 0.6 })), milk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.6, 20), M(0xf2f2ff, { roughness: 0.5, transparent: true, opacity: 0.9 }));
    g.add(tube, cream, milk); g.position.set(Math.cos(i * TAU / 4) * 1.0, -0.3, Math.sin(i * TAU / 4) * 1.0); rotor.add(g); tubes.push({ g, cream, milk });
  }
  m.part('f_rotor', 'Centrifuge rotor with milk tubes', 'Spinning very fast pushes the denser particles outward/down and lighter ones up. Cream (fat) is lighter, so it collects at the top. Used in dairies, diagnostic labs and washing machine driers.', cf, { mode: 'cent' });
  m.param({ id: 'mode', label: 'Method', type: 'buttons', value: 'distil', options: [['distil', 'Distillation'], ['chrom', 'Chromatography'], ['cent', 'Centrifugation']] });
  m.param({ id: 'prog', label: 'Progress', type: 'range', min: 0, max: 1, step: 0.01, value: 0.4 });
  m.param({ id: 'play', label: 'Play', type: 'toggle', value: false });
  m.autoParams = ['prog'];
  const curveV = new THREE.CatmullRomCurve3([V(-2.4, -0.1, 0), V(-2.4, 1.0, 0), V(-2.4, 1.45, 0), V(-0.5, 0.82, 0), V(1.4, 0.2, 0), V(1.6, -0.6, 0)]);
  m.update = (P, t, dt, st) => {
    if (P.play && st) { const np = (P.prog + dt * 0.08) % 1; st.params.prog = np; P.prog = np; }
    const p = P.prog, mode = P.mode || m.mode;
    vap.visible = mode === 'distil';
    if (vap.visible) {
      for (let i = 0; i < 40; i++) { const u = ((i / 40) + t * 0.15) % 1, pt = curveV.getPointAt(u); place(vap, i, pt.x, pt.y, pt.z, p > 0.05 && u < 0.92 ? 1 : 0); }
      vap.instanceMatrix.needsUpdate = true;
      flame.scale.set(1, 0.9 + 0.2 * Math.sin(t * 20), 1);
      rec.liquid.scale.y = 1 + p * 9; rec.liquid.position.y = -0.45 + (0.9 * 0.05 * (1 + p * 9)) / 2;
      liq.scale.y = 0.55 - p * 0.2; liq.position.y = -0.25 - p * 0.12;
    }
    if (mode === 'chrom') {
      const front = -1.0 + p * 2.0; wet.scale.y = 0.2 + p * 2.1; wet.position.y = -1.1 + (wet.scale.y - 0.2) * 0.5 - 0.0;
      dyeMesh.forEach((d, i) => { d.position.set(0, -0.6 + (front + 0.6) * dyeSpeed[i] * (p > 0 ? 1 : 0), 0.02); d.scale.set(1 + p * 0.3, 0.6 + p * 0.2, 0.12); });
    }
    if (mode === 'cent') {
      rotor.rotation.y += dt * 25 * p;
      tubes.forEach((o) => { o.cream.position.y = 0.35 * smooth(0, 1, p) + 0.05; o.milk.position.y = -0.2; o.cream.material.opacity = 1; o.milk.material.color.setHex(p > 0.6 ? 0xdfe6ff : 0xf2f2ff); });
    }
  };
  m.hud = (P) => (P.mode === 'chrom' ? { title: 'Paper chromatography', lines: [`Solvent front: ${(P.prog * 100).toFixed(0)}% up the paper`, 'Most soluble dye travels farthest.', 'Rf = distance moved by dye ÷ distance moved by solvent'] }
    : P.mode === 'cent' ? { title: 'Centrifugation', lines: [`Spin: ${(P.prog * 12000).toFixed(0)} rpm`, 'Denser particles go to the bottom, lighter ones float.', 'Separates cream from milk, blood cells from plasma.'] }
      : { title: 'Simple distillation', lines: [`Thermometer: ${(25 + Math.min(1, P.prog * 2) * 31).toFixed(0)} °C`, 'Acetone (56 °C) boils off and condenses; water stays.', 'For liquids with boiling points < 25 °C apart, use fractional distillation.'] });
  return m;
}
