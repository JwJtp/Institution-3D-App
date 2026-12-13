// Class 9 Biology (NCERT Exploration 2026–27): cell, tissues, diversity, Earth as a system.
import * as THREE from 'three';
import { createModel, organicMat, M, glow, glass, blob, tubeAlong, sphere, cyl, V, TAU, clamp, smooth, mulberry, fbm } from '../kit.js';
import { label, wideLabel, swarm, place, arrow, setArrow, metal, liquid } from './scikit.js';

/* ================= PROKARYOTE vs EUKARYOTE ================= */
export function cellCompare() {
  const m = createModel({ view: [0.1, 0.35, 1], zoom: 0.95, floor: true, explodeScale: 0.8 });
  // prokaryote (bacterium) on the left, drawn 10× bigger than real scale
  const P = new THREE.Group(); P.position.set(-2.6, 0.2, 0);
  const wall = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.5, 12, 32), glass(0x7fe0a8, 0.3, { roughness: 0.3 })); wall.rotation.z = Math.PI / 2; wall.position.copy(P.position);
  m.part('p_wall', 'Cell wall + membrane (bacterium)', 'Bacteria have a cell wall outside the plasma membrane, but no membrane-bound organelles. They are prokaryotes: "pro" = before, "karyon" = nucleus.', wall, { back: true });
  const nucleoid = tubeAlong(Array.from({ length: 40 }, (_, i) => V(Math.sin(i * 0.9) * 0.6, Math.cos(i * 1.3) * 0.25, Math.sin(i * 1.7) * 0.25)), 0.03, organicMat(0x9b6bff), { radial: 6 });
  nucleoid.position.copy(P.position); m.part('p_nucleoid', 'Nucleoid (no nuclear membrane)', 'The DNA is a single circular chromosome lying free in the cytoplasm. This region is called the nucleoid. There is no nuclear membrane.', nucleoid, { explode: V(0, 0.8, 0.6) });
  const plas = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 8, 24), organicMat(0xff8fd0)); plas.position.set(-2.2, 0.0, 0.3);
  m.part('p_plasmid', 'Plasmid', 'Small extra ring of DNA. Plasmids can carry genes for antibiotic resistance.', plas, { explode: V(0.6, -0.4, 0.6) });
  const ribP = swarm(70, 0.03, M(0xf4f1ea)); const rr = mulberry(2); for (let i = 0; i < 70; i++) place(ribP, i, -2.6 + (rr() - 0.5) * 1.9, 0.2 + (rr() - 0.5) * 0.8, (rr() - 0.5) * 0.8);
  m.part('p_ribo', '70S ribosomes', 'Bacteria have smaller (70S) ribosomes that make proteins. Ribosomes are the only "organelle" bacteria share with eukaryotes and they have no membrane.', ribP, { explode: V(0, -0.6, 0.6) });
  const flag = tubeAlong(Array.from({ length: 24 }, (_, i) => V(-3.95 - i * 0.09, 0.2 + Math.sin(i * 0.8) * 0.15, Math.cos(i * 0.8) * 0.1)), 0.025, organicMat(0xd7f5e3), { radial: 6 });
  m.part('p_flag', 'Flagellum', 'A whip-like tail that rotates like a propeller to move the bacterium.', flag, { explode: V(-0.6, 0, 0) });
  const pili = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const d = V(Math.cos(a) * 0.2, Math.sin(a), Math.cos(a * 1.3) * 0.6).normalize(); const s = V(-2.6 + Math.cos(a) * 0.9, 0.2 + d.y * 0.62, d.z * 0.62); pili.add(cyl(s, s.clone().add(d.clone().multiplyScalar(0.25)), 0.008, M(0xd7f5e3))); }
  m.part('p_pili', 'Pili', 'Short hair-like threads that help the bacterium stick to surfaces.', pili);
  // eukaryote (simplified animal cell) on the right
  const E = blob(1.55, glass(0xff9ab8, 0.22, { roughness: 0.25 }), { s: [1, 0.85, 1], amp: 0.05, seed: 3 }); E.position.set(1.7, 0.4, 0);
  m.part('e_mem', 'Plasma membrane (eukaryotic cell)', 'Eukaryotic cells ("eu" = true, "karyon" = nucleus) are about 10 times bigger and have many membrane-bound organelles. Plants, animals, fungi and protists are eukaryotes.', E, { back: true });
  const nuc = sphere(0.55, glass(0xb58cff, 0.45), 1.7, 0.4, 0, 40); const nucl = sphere(0.2, organicMat(0x5a2ea0), 1.8, 0.45, 0.15); const ng = new THREE.Group(); ng.add(nuc, nucl);
  m.part('e_nuc', 'True nucleus with nuclear membrane', 'The DNA is enclosed in a double nuclear membrane with pores. The dark nucleolus makes ribosomes.', ng, { explode: V(0, 1.2, 0.4) });
  const mitoG = new THREE.Group(); [[0.7, 0.9, 0.5], [2.6, -0.1, 0.4], [1.3, -0.3, 0.8], [2.4, 0.9, -0.6]].forEach(([x, y, z], i) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.35, 8, 16), organicMat(0xff8a4a)); c.position.set(x, y, z); c.rotation.set(i, i * 2, i * 0.5); mitoG.add(c); });
  m.part('e_mito', 'Mitochondria', 'Membrane-bound powerhouses that release energy as ATP. Absent in prokaryotes.', mitoG, { explode: V(0.8, 0, 0.8) });
  const er = new THREE.Group(); for (let i = 0; i < 4; i++) er.add(new THREE.Mesh(new THREE.TorusGeometry(0.72 + i * 0.12, 0.03, 8, 40, 2.4), organicMat(0x5fb7e8))); er.position.set(1.7, 0.4, 0); er.rotation.set(0.4, 0.2, 2.2);
  m.part('e_er', 'Endoplasmic reticulum', 'Network of membrane tubes that transports materials. Rough ER has ribosomes; smooth ER makes lipids.', er, { explode: V(-0.4, -0.8, 0.8) });
  const gol = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 24, 2.6), organicMat(0xf0b23c)); c.position.set(0, i * 0.08, 0); c.rotation.x = Math.PI / 2; gol.add(c); } gol.position.set(2.5, 0.2, 0.6);
  m.part('e_golgi', 'Golgi apparatus', 'Packages and dispatches proteins, and forms lysosomes.', gol, { explode: V(1.2, 0.4, 0.4) });
  m.add(label('Prokaryote', -2.6, 1.35, 0, 0.36)); m.add(label('Eukaryote', 1.7, 2.05, 0, 0.36));
  m.param({ id: 'move', label: 'Bacterium swims', type: 'toggle', value: true });
  m.update = (P0, t) => { flag.rotation.x = P0.move ? t * 6 : 0; };
  m.hud = () => ({ title: 'Prokaryote vs eukaryote', lines: ['Size: 1–10 µm vs 10–100 µm', 'Nucleus: nucleoid (no membrane) vs true nucleus', 'Organelles: no membrane-bound organelles vs many'] });
  return m;
}

/* ================= OSMOSIS & PLASMOLYSIS ================= */
export function osmosis() {
  const m = createModel({ view: [0.25, 0.4, 1], zoom: 0.95, floor: true });
  const tank = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.6, 3.4), liquid(0x5aa0ff, 0.12)); tank.position.y = 0.3;
  m.part('sol', 'Outside solution', 'Change the salt or sugar concentration of the outside solution with the slider.', tank, { back: true });
  // plant cell
  const pc = new THREE.Group(); pc.position.set(-1.5, 0.3, 0);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.7, 1.7), glass(0x7fe08a, 0.22, { roughness: 0.4 })); pc.add(wall);
  const wallEdges = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial({ color: 0x5fd07a })); pc.add(wallEdges);
  m.part('wall', 'Cell wall (plant)', 'Rigid and freely permeable. It stops the plant cell from bursting when it swells, making it turgid (firm).', pc, { back: true });
  const memb = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.54, 1.54, 1, 1, 1), glass(0x9bff7a, 0.35)); memb.position.copy(pc.position);
  m.part('memb', 'Plasma membrane (selectively permeable)', 'Lets water through but not most dissolved salts or sugars. This is why osmosis happens.', memb);
  const vac = blob(0.6, glass(0x6ac8ff, 0.55), { s: [1.25, 0.9, 0.9], amp: 0.04, seed: 2 }); vac.position.copy(pc.position);
  m.part('vac', 'Large central vacuole', 'Full of cell sap. It swells when water enters and shrinks when water leaves.', vac);
  const chl = swarm(18, 0.09, organicMat(0x3fa84a), 10); m.group.add(chl);
  // red blood cell
  const rbc = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.32, 24, 48), organicMat(0xd23d55, { clearcoat: 0.8 })); rbc.position.set(1.9, 0.3, 0); rbc.rotation.y = 0.6;
  const rbcG = new THREE.Group(); rbcG.add(rbc); m.part('rbc', 'Red blood cell (animal)', 'Has no cell wall. In pure water it swells and bursts (haemolysis). In strong salt solution it shrinks and crinkles.', rbcG);
  m.add(label('Plant cell', -1.5, 1.85, 0, 0.32)); m.add(label('Animal cell (RBC)', 1.9, 1.85, 0, 0.32));
  const W = 90, wat = swarm(W, 0.05, glow(0x8fd8ff, 1.2), 8); m.group.add(wat); wat.userData.noFit = true;
  const rnd = mulberry(9), WD = Array.from({ length: W }, () => [rnd(), rnd(), rnd(), rnd() < 0.5 ? 0 : 1]);
  m.param({ id: 'c', label: 'Outside concentration', type: 'range', min: 0, max: 100, step: 1, value: 0, unit: '%' });
  m.param({ id: 'flow', label: 'Show water molecules', type: 'toggle', value: true });
  const state = (c) => (c < 5 ? 'hypo' : c > 15 ? 'hyper' : 'iso');
  m.update = (P, t) => {
    const c = P.c, s = state(c), k = c <= 10 ? 1 + (10 - c) * 0.012 : 1 - smooth(10, 100, c) * 0.5;
    vac.scale.set(1.25 * k * (c < 10 ? 1.25 : 1), 0.9 * k * (c < 10 ? 1.35 : 1), 0.9 * k * (c < 10 ? 1.3 : 1));
    const mk = c <= 10 ? 1 : 1 - smooth(15, 100, c) * 0.45; memb.scale.set(mk, mk, mk);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; place(chl, i, -1.5 + Math.cos(a) * 0.85 * mk, 0.3 + Math.sin(a * 2) * 0.55 * mk, Math.sin(a) * 0.68 * mk, 1); }
    chl.instanceMatrix.needsUpdate = true;
    const rk = c < 3 ? 1.35 : c > 15 ? 0.7 : 1; rbc.scale.set(rk, rk, rk * (c > 15 ? 0.7 : 1)); rbc.geometry.parameters && (rbc.rotation.x = c > 15 ? Math.sin(t * 2) * 0.05 : 0);
    wat.visible = !!P.flow;
    const dir = s === 'hypo' ? 1 : s === 'hyper' ? -1 : 0;
    for (let i = 0; i < W; i++) {
      const d = WD[i], u = (d[0] + t * 0.15) % 1, tgt = d[3] ? V(1.9, 0.3, 0) : V(-1.5, 0.3, 0);
      const out = tgt.clone().add(V((d[1] - 0.5) * 2.2 + (d[3] ? 0.9 : -0.9), (d[2] - 0.5) * 1.6, (d[1] - 0.3) * 1.2));
      const p = dir === 0 ? out.clone().lerp(tgt, 0.5 + 0.12 * Math.sin(t * 2 + i)) : dir > 0 ? out.clone().lerp(tgt, u) : tgt.clone().lerp(out, u);
      place(wat, i, p.x, p.y, p.z, 1);
    }
    wat.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => { const s = state(P.c); return s === 'hypo' ? { title: 'Hypotonic (dilute) solution', lines: ['Water moves INTO the cells by osmosis.', 'Plant cell: becomes turgid, wall stops it bursting.', 'RBC: swells and may burst (no cell wall).'] }
    : s === 'iso' ? { title: 'Isotonic solution (≈0.9% salt)', lines: ['Same concentration inside and outside.', 'Water moves in and out equally: no change.', 'This is why saline drips are 0.9% NaCl.'] }
      : { title: `Hypertonic (${P.c}%) solution`, lines: ['Water moves OUT of the cells by osmosis.', 'Plant cell: membrane pulls away from the wall = PLASMOLYSIS.', 'RBC: shrinks and crinkles. (Why salted pickles last long!)'] }; };
  return m;
}

/* ================= PLANT TISSUES: xylem & phloem ================= */
export function plantTissue() {
  const m = createModel({ view: [0.5, 1.1, 1], zoom: 0.95, floor: true, sliceable: true, sliceAxis: 'z', explodeScale: 0.9 });
  const H = 2.6, R = 1.9;
  const epi = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 64, 1, true), organicMat(0x6fd06a, { side: THREE.DoubleSide, transparent: true, opacity: 0.22, depthWrite: false }));
  m.part('epi', 'Epidermis (protective tissue)', 'Single outer layer of cells, often with a waxy cuticle that reduces water loss. In older stems it is replaced by cork (dead cells with suberin).', epi, { explode: V(0, 0, 1.4), back: true });
  const ctx = new THREE.Group(), rnd = mulberry(5), pm = organicMat(0xcfeeb0, { transparent: true, opacity: 0.85 });
  for (let i = 0; i < 110; i++) { const a = rnd() * TAU, r = 1.2 + rnd() * 0.5; const c = blob(0.17, pm, { s: [1, 1.5, 1], amp: 0.05, seed: i, seg: 14 }); c.position.set(Math.cos(a) * r, (rnd() - 0.5) * (H - 1), Math.sin(a) * r); ctx.add(c); }
  m.part('paren', 'Parenchyma (cortex)', 'Living, thin-walled cells with spaces between them. They store food. With chloroplasts it is called chlorenchyma; with big air spaces (in water plants) it is aerenchyma.', ctx, { explode: V(0, 0, 0.9) });
  const coll = new THREE.Group(); const cm = organicMat(0xa9e07a, { transparent: true, opacity: 0.6 });
  for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU, c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, H * 0.98, 8), cm); c.position.set(Math.cos(a) * (R - 0.16), 0, Math.sin(a) * (R - 0.16)); coll.add(c); }
  m.part('coll', 'Collenchyma', 'Living cells with walls thickened at the corners. Gives flexibility so stems and leaf stalks bend without breaking.', coll, { explode: V(0, 0, 1.15) });
  const vb = new THREE.Group(), xy = new THREE.Group(), ph = new THREE.Group(), sc = new THREE.Group();
  const xm = organicMat(0x6b8fd6, { transparent: true, opacity: 0.55 }), xRing = M(0x3a5fb8, { roughness: 0.5 }), pmat = organicMat(0xffb46b, { transparent: true, opacity: 0.55 }), sm = organicMat(0xe6dcc0);
  const bundles = 6, xyPos = [], phPos = [];
  for (let b = 0; b < bundles; b++) {
    const a = (b / bundles) * TAU, cx = Math.cos(a), cz = Math.sin(a);
    for (let k = 0; k < 3; k++) { const r = 0.55 + k * 0.07, off = (k - 1) * 0.2; const p = V(cx * r - cz * off, 0, cz * r + cx * off); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, H * 0.98, 14, 1, true), xm); t.position.copy(p); xy.add(t);
      for (let j = 0; j < 6; j++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 16), xRing); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, -H / 2 + 0.2 + j * 0.45, p.z); xy.add(ring); } xyPos.push(p); }
    for (let k = 0; k < 2; k++) { const r = 0.95, off = (k - 0.5) * 0.22; const p = V(cx * r - cz * off, 0, cz * r + cx * off); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, H * 0.98, 12, 1, true), pmat); t.position.copy(p); ph.add(t);
      for (let j = 0; j < 5; j++) { const plate = new THREE.Mesh(new THREE.CircleGeometry(0.075, 12), M(0xd98a3a, { side: THREE.DoubleSide })); plate.rotation.x = Math.PI / 2; plate.position.set(p.x, -H / 2 + 0.3 + j * 0.55, p.z); ph.add(plate); } phPos.push(p); }
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, H * 0.98, 8), sm); cap.position.set(cx * 1.13, 0, cz * 1.13); sc.add(cap);
  }
  vb.add(xy, ph);
  m.part('xylem', 'Xylem (vessels & tracheids)', 'Dead, hollow tubes with lignin rings. They carry WATER and minerals UP from the roots to the leaves (one way only). Watch the blue dots.', xy, { explode: V(0, 0.6, 0) });
  m.part('phloem', 'Phloem (sieve tubes)', 'Living sieve tubes joined end to end by sieve plates, with companion cells. They carry FOOD (sugar) made in leaves to all parts, up and down. Watch the orange dots.', ph, { explode: V(0, -0.6, 0) });
  m.part('scler', 'Sclerenchyma fibres', 'Dead cells with very thick lignified walls. Make the plant hard and stiff. Husk of coconut and jute fibres are sclerenchyma.', sc, { explode: V(0, 0, 0.5) });
  const NW = 90, NF = 60, wDots = swarm(NW, 0.04, glow(0x5ab8ff, 2), 8), fDots = swarm(NF, 0.04, glow(0xffa24a, 2), 8); m.group.add(wDots, fDots); wDots.userData.noFit = fDots.userData.noFit = true;
  m.param({ id: 'flow', label: 'Show transport', type: 'toggle', value: true });
  m.param({ id: 'transp', label: 'Transpiration pull', type: 'range', min: 0.2, max: 2, step: 0.1, value: 1, unit: '×' });
  m.update = (P, t, dt, st) => {
    wDots.visible = fDots.visible = !!P.flow && !(st && st._ex > 0.05);
    for (let i = 0; i < NW; i++) { const p = xyPos[i % xyPos.length], u = ((i * 0.137 + t * 0.12 * P.transp) % 1); place(wDots, i, p.x, -H / 2 + u * H, p.z, 1); }
    for (let i = 0; i < NF; i++) { const p = phPos[i % phPos.length], dirn = i % 3 === 0 ? 1 : -1, u = (i * 0.173 + t * 0.06) % 1; place(fDots, i, p.x, dirn > 0 ? -H / 2 + u * H : H / 2 - u * H, p.z, 1); }
    wDots.instanceMatrix.needsUpdate = true; fDots.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => ({ title: 'Simple + complex tissues of a dicot stem', lines: ['Xylem: water ↑ (dead cells) · Phloem: food ↕ (living cells)', `Transpiration from leaves pulls water up: ${P.transp}× speed`, 'Use Slice to look inside the stem.'] });
  return m;
}

/* ================= MUSCLES & JOINT: arm ================= */
export function muscleArm() {
  const m = createModel({ view: [0.15, 0.2, 1], zoom: 0.9, floor: true, explodeScale: 0.8 });
  const bone = organicMat(0xf1e6c8, { roughness: 0.55 });
  const hum = tubeAlong([V(0, 3.2, 0), V(0.05, 2.0, 0), V(0, 0.4, 0)], 0.16, bone, { taper: (t) => 1 - 0.25 * Math.sin(t * Math.PI) });
  const hg = new THREE.Group(); hg.add(hum); hg.add(sphere(0.32, bone, 0, 3.25, 0)); hg.add(blob(0.26, bone, { s: [1.4, 0.8, 1], seed: 1 }).translateY(0.3));
  m.part('humerus', 'Humerus (upper arm bone)', 'Bones form the framework of the body (skeletal system). The humerus meets the forearm bones at the elbow.', hg);
  const fore = new THREE.Group(); fore.position.set(0, 0.3, 0); m.add(fore);
  const rad = tubeAlong([V(0.08, 0, 0.06), V(1.4, 0, 0.12), V(2.7, 0, 0.1)], 0.09, bone), uln = tubeAlong([V(-0.05, 0, -0.06), V(1.4, 0, -0.12), V(2.7, 0, -0.08)], 0.1, bone);
  const fg = new THREE.Group(); fg.add(rad, uln); fore.add(fg);
  m.part('fore', 'Radius & ulna (forearm)', 'Two bones of the forearm. They move as one unit at the elbow hinge.', fg);
  const hand = blob(0.35, organicMat(0xf0b89a), { s: [1.4, 0.5, 1.0], seed: 4 }); hand.position.set(3.0, 0, 0); fore.add(hand);
  const ball = sphere(0.32, M(0xff5a6e, { clearcoat: 1 }), 3.0, 0.45, 0); fore.add(ball);
  m.part('load', 'Ball in hand (load)', 'The forearm works like a class III lever: the elbow is the fulcrum, the biceps pulls between the fulcrum and the load.', ball);
  const cart = sphere(0.22, glass(0x9fe8ff, 0.55), 0, 0.32, 0, 24); m.part('cart', 'Cartilage & synovial joint', 'Smooth cartilage covers the bone ends and synovial fluid lubricates the joint, so the bones glide without wear. The elbow is a hinge joint.', cart);
  const lig = new THREE.Group(); lig.add(cyl(V(0.15, 0.55, 0.2), V(0.35, 0.2, 0.2), 0.04, M(0xffffff, { roughness: 0.3 }))); lig.add(cyl(V(-0.15, 0.55, -0.2), V(-0.1, 0.1, -0.2), 0.04, M(0xffffff, { roughness: 0.3 })));
  m.part('lig', 'Ligaments (bone to bone)', 'Strong, elastic bands of connective tissue that hold bones together at a joint. A sprain is a stretched or torn ligament.', lig);
  const musM = organicMat(0xc8404f, { clearcoat: 0.5, emissive: 0x400010, emissiveIntensity: 0 });
  const bic = blob(0.42, musM, { s: [0.75, 2.3, 0.8], amp: 0.05, seed: 6 }); m.part('biceps', 'Biceps (front)', 'Striated (voluntary) muscle. When it CONTRACTS it gets shorter and thicker and pulls the forearm up. Muscles can only pull, never push.', bic);
  const triM = organicMat(0xb03848, { clearcoat: 0.5, emissive: 0x400010, emissiveIntensity: 0 });
  const tri = blob(0.4, triM, { s: [0.75, 2.3, 0.8], amp: 0.05, seed: 7 }); m.part('triceps', 'Triceps (back)', 'Works opposite to the biceps. When it contracts the arm straightens. Muscles that work in pairs like this are antagonistic.', tri);
  const ten = new THREE.Group(); const tm = M(0xf5f0e6, { roughness: 0.3, clearcoat: 1 }); const t1 = cyl(V(), V(0, 1, 0), 0.05, tm), t2 = cyl(V(), V(0, 1, 0), 0.05, tm); ten.add(t1, t2);
  m.part('tendon', 'Tendons (muscle to bone)', 'Tough, inelastic fibrous tissue that joins muscle to bone, so the pull of the muscle moves the bone.', ten);
  m.param({ id: 'bend', label: 'Bend the elbow', type: 'range', min: 0, max: 140, step: 1, value: 70, unit: '°' });
  m.param({ id: 'play', label: 'Lift and lower (curl)', type: 'toggle', value: false });
  m.autoParams = ['bend'];
  const setC = (c, a, b) => { const d = b.clone().sub(a); c.position.copy(a).add(b).multiplyScalar(0.5); c.scale.set(0.05, d.length(), 0.05); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  m.update = (P, t, dt, st) => {
    if (P.play && st) { const v = 70 + 65 * Math.sin(t * 1.4); st.params.bend = v; P.bend = v; }
    fore.rotation.z = ((P.bend - 90) * Math.PI) / 180; // 0° = arm straight down, 140° = curled up
    const k = P.bend / 140;
    const ins = V(0.55, 0.15, 0.15).applyAxisAngle(V(0, 0, 1), fore.rotation.z).add(fore.position);
    bic.scale.set(0.75 + k * 0.35, 2.3 - k * 0.6, 0.8 + k * 0.35); bic.position.set(0.42 + k * 0.08, 1.85 - k * 0.1, 0.12);
    tri.scale.set(0.75 - k * 0.12, 2.3 + k * 0.2, 0.8 - k * 0.1); tri.position.set(-0.38, 1.9, -0.05);
    musM.emissiveIntensity = k * 0.9; triM.emissiveIntensity = (1 - k) * 0.6;
    setC(t1, V(0.45, 0.85 - k * 0.1, 0.12), ins); setC(t2, V(-0.35, 0.75, -0.05), V(-0.25, 0.15, -0.05));
  };
  m.hud = (P) => ({ title: P.bend > 70 ? 'Biceps contracts · triceps relaxes' : 'Triceps contracts · biceps relaxes', lines: [`Elbow angle: ${(180 - P.bend).toFixed(0)}°`, 'Antagonistic pair: one pulls, the other relaxes.', 'Good posture keeps muscles and joints balanced and reduces strain.'] });
  return m;
}

/* ================= FIVE KINGDOMS ================= */
export function kingdoms() {
  const m = createModel({ view: [0, 0.55, 1], zoom: 0.9, floor: true, autoRotate: true });
  const R = 3.2, ped = (i) => { const a = (i / 5) * TAU - Math.PI / 2, g = new THREE.Group(); g.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.3, 40), metal(0x2a3142, { roughness: 0.4 })); p.position.y = -0.15; g.add(p); return g; };
  // 1 Monera
  const mon = ped(0); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.4, 8, 16), organicMat(0x7fe0a8)); c.position.set((i - 2) * 0.25, 0.3 + (i % 2) * 0.2, (i % 3 - 1) * 0.2); c.rotation.z = i; mon.add(c); }
  mon.add(label('Monera', 0, 1.3, 0, 0.32)); m.part('monera', 'Kingdom Monera (bacteria)', 'Prokaryotic, unicellular. No true nucleus. Can be autotrophic or heterotrophic. Examples: bacteria, cyanobacteria (blue-green algae), Mycoplasma.', mon);
  // 2 Protista
  const pro = ped(1); const amoeba = blob(0.45, glass(0x8fd8ff, 0.5), { s: [1.3, 0.55, 1], amp: 0.25, freq: 2.5, seed: 4 }); amoeba.position.y = 0.4; pro.add(amoeba); pro.add(sphere(0.12, organicMat(0x5a2ea0), 0.1, 0.42, 0));
  pro.add(label('Protista', 0, 1.3, 0, 0.32)); m.part('protista', 'Kingdom Protista', 'Unicellular eukaryotes. Some use pseudopodia (Amoeba), cilia (Paramecium) or flagella (Euglena) to move. Examples: Amoeba, Paramecium, diatoms.', pro);
  // 3 Fungi
  const fun = ped(2); const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 20), organicMat(0xf4ead8)); stalk.position.y = 0.35; fun.add(stalk);
  const capM = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, TAU, 0, Math.PI / 2), organicMat(0xc8643a)); capM.position.y = 0.65; capM.scale.y = 0.6; fun.add(capM);
  fun.add(label('Fungi', 0, 1.3, 0, 0.32)); m.part('fungi', 'Kingdom Fungi', 'Eukaryotic, heterotrophic saprophytes that feed on dead matter. Cell wall made of chitin. Examples: mushroom (Agaricus), yeast, Penicillium, Aspergillus.', fun);
  // 4 Plantae
  const pla = ped(3); pla.add(cyl(V(0, 0, 0), V(0, 0.9, 0), 0.05, organicMat(0x6a8a3a)));
  for (let i = 0; i < 6; i++) { const l = blob(0.22, organicMat(0x3fa84a), { s: [1.6, 0.2, 0.7], seed: i }); const a = i * 1.1; l.position.set(Math.cos(a) * 0.25, 0.35 + i * 0.1, Math.sin(a) * 0.25); l.rotation.y = -a; pla.add(l); }
  pla.add(label('Plantae', 0, 1.3, 0, 0.32)); m.part('plantae', 'Kingdom Plantae', 'Multicellular eukaryotes with cellulose cell walls and chlorophyll. Autotrophs that make food by photosynthesis. Groups: algae, bryophytes, pteridophytes, gymnosperms, angiosperms.', pla);
  // 5 Animalia
  const ani = ped(4); const fish = blob(0.38, organicMat(0xff9a4a, { clearcoat: 1 }), { s: [1.6, 0.8, 0.5], seed: 8 }); fish.position.y = 0.5; ani.add(fish);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 3), organicMat(0xff7a3a)); tail.rotation.z = Math.PI / 2; tail.position.set(-0.7, 0.5, 0); ani.add(tail); ani.add(sphere(0.05, M(0x111111), 0.4, 0.6, 0.15));
  ani.add(label('Animalia', 0, 1.3, 0, 0.32)); m.part('animalia', 'Kingdom Animalia', 'Multicellular eukaryotes with no cell wall. Heterotrophs that usually move. From sponges to mammals, vertebrates and invertebrates.', ani);
  // virus in the centre
  const vir = new THREE.Group(); const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), glass(0xff7ad0, 0.55, { emissive: 0x6a0a50, emissiveIntensity: 0.5 })); head.position.y = 1.2; vir.add(head);
  vir.add(cyl(V(0, 0.85, 0), V(0, 0.3, 0), 0.07, metal(0xc9d2e3))); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; vir.add(cyl(V(0, 0.3, 0), V(Math.cos(a) * 0.45, -0.05, Math.sin(a) * 0.45), 0.02, metal(0xc9d2e3))); }
  m.part('virus', 'Virus (not in any kingdom)', 'Viruses are not cells. They have DNA or RNA inside a protein coat and can reproduce only inside a living host cell. Outside they are like non-living crystals. Diseases: common cold, COVID-19, polio.', vir);
  m.param({ id: 'spin', label: 'Specimens rotate', type: 'toggle', value: true });
  m.update = (P, t) => { if (!P.spin) return; [mon, pro, fun, pla, ani].forEach((g, i) => { g.children.slice(1).forEach((c) => { if (!c.isSprite) c.rotation.y = t * 0.6 + i; }); }); head.rotation.y = t; amoeba.scale.set(1.3 + 0.15 * Math.sin(t * 2), 0.55, 1 + 0.15 * Math.cos(t * 2)); };
  m.hud = () => ({ title: 'Whittaker\'s five kingdoms (1969)', lines: ['Basis: cell type, body organisation, mode of nutrition.', 'Binomial name = Genus + species, e.g. Homo sapiens, Mangifera indica.', 'Hierarchy: Kingdom → Phylum → Class → Order → Family → Genus → Species'] });
  return m;
}

/* ================= EARTH AS A SYSTEM: water & carbon cycles ================= */
export function earthCycles() {
  const m = createModel({ mode: 'water', view: [0.2, 0.45, 1], zoom: 0.85, floor: false });
  const land = new THREE.Group();
  const groundG = new THREE.PlaneGeometry(9, 5, 90, 50); groundG.rotateX(-Math.PI / 2);
  const p = groundG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = x > 0.4 ? (fbm(x * 0.5, z * 0.5, 1, 3) - 0.4) * 0.8 + smooth(1.5, 4.5, x) * 2.2 * (1 - Math.abs(z) / 3) : -0.25; p.setY(i, y); }
  groundG.computeVertexNormals();
  const ground = new THREE.Mesh(groundG, M(0x4f8a3a, { roughness: 0.9, clearcoat: 0, sheen: 0, flatShading: false })); land.add(ground);
  m.part('land', 'Land, soil and mountains (geosphere)', 'The solid Earth. Rocks weather into soil, which holds water and minerals for plants.', land);
  const sea = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 5), liquid(0x2f7dff, 0.75)); sea.position.set(-2.2, -0.2, 0);
  m.part('sea', 'Ocean (hydrosphere)', 'Holds about 97% of Earth\'s water. Sunlight evaporates water from its surface. The ocean also dissolves a lot of CO₂.', sea);
  const sun = sphere(0.55, glow(0xffd36b, 3), -3.8, 3.4, -1.5, 32); m.part('sun', 'Sun (energy source)', 'Solar radiation drives the water cycle, winds and photosynthesis. Earth is a system: energy flows through it, matter cycles within it.', sun);
  const cloud = new THREE.Group(); for (let i = 0; i < 7; i++) cloud.add(blob(0.45, M(0xf4f7ff, { roughness: 0.9, transparent: true, opacity: 0.92 }), { s: [1.3, 0.7, 1], seed: i, amp: 0.2 }).translateX(i * 0.38 - 1.1).translateY((i % 2) * 0.2));
  cloud.position.set(1.0, 2.8, 0); m.part('cloud', 'Clouds (atmosphere)', 'Water vapour rises, cools and condenses into tiny droplets that form clouds. Winds move them over land.', cloud);
  const trees = new THREE.Group(); [[1.0, 0.8], [1.6, -0.9], [2.2, 0.3], [0.8, -1.6]].forEach(([x, z]) => { const tr = new THREE.Group(); tr.add(cyl(V(0, 0, 0), V(0, 0.6, 0), 0.06, organicMat(0x6a4a2a))); tr.add(blob(0.35, organicMat(0x2f8a3a), { seed: x * 10 }).translateY(0.8)); tr.position.set(x, 0.05, z); trees.add(tr); });
  m.part('trees', 'Forests (biosphere)', 'Plants take in CO₂ for photosynthesis and release O₂. They also release water vapour by transpiration.', trees);
  const fac = new THREE.Group(); const fb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.6), M(0x6a7286)); fb.position.y = 0.3; fac.add(fb); fac.add(cyl(V(0.25, 0.3, 0), V(0.25, 1.4, 0), 0.1, M(0x8a92a6))); fac.position.set(0.0, 0, 1.6);
  m.part('factory', 'Factory & vehicles (human impact)', 'Burning fossil fuels adds extra CO₂ to the air. More CO₂ traps more heat (greenhouse effect) and leads to global warming.', fac, { mode: 'carbon' });
  const river = tubeAlong([V(4.0, 1.6, -0.4), V(3.0, 0.7, -0.2), V(2.0, 0.2, 0.2), V(1.0, 0.0, -0.1), V(0.1, -0.08, 0.1)], 0.12, liquid(0x5aa0ff, 0.85)); m.part('river', 'River (runoff)', 'Rain and melted snow flow back to the sea as rivers and groundwater, completing the water cycle.', river, { mode: 'water' });
  const N = 120, dots = swarm(N, 0.06, glow(0x8fd8ff, 1.6), 8); m.group.add(dots); dots.userData.noFit = true;
  const co2 = swarm(80, 0.07, glow(0x9a9a9a, 0.6), 8); m.group.add(co2); co2.userData.noFit = true;
  m.param({ id: 'mode', label: 'Cycle', type: 'buttons', value: 'water', options: [['water', 'Water cycle'], ['carbon', 'Carbon cycle']] });
  m.param({ id: 'human', label: 'Fossil fuel burning', type: 'range', min: 0, max: 100, step: 5, value: 30, unit: '%' });
  m.param({ id: 'speed', label: 'Speed', type: 'range', min: 0.2, max: 2, step: 0.1, value: 1, unit: '×' });
  const evap = (u, i) => V(-3.5 + (i % 9) * 0.35, -0.05 + u * 2.8, -1.5 + ((i * 7) % 11) * 0.28);
  const rain = (u, i) => V(0.6 + (i % 8) * 0.18, 2.5 - u * 2.4, -0.6 + ((i * 5) % 9) * 0.15);
  let tt = 0;
  m.update = (P, t, dt) => {
    tt += dt * P.speed; const water = (P.mode || m.mode) === 'water';
    dots.visible = water; co2.visible = !water;
    cloud.position.x = 1.0 + Math.sin(tt * 0.2) * 0.3;
    if (water) { for (let i = 0; i < N; i++) { const u = (i / N + tt * 0.12) % 1, half = i % 2; const q = half ? evap(u, i) : rain(u, i); place(dots, i, q.x, q.y, q.z, half ? 0.6 : 1); } dots.instanceMatrix.needsUpdate = true; }
    else {
      const nOut = Math.round(20 + P.human * 0.6);
      for (let i = 0; i < 80; i++) { const u = (i / 80 + tt * 0.1) % 1; let q;
        if (i < nOut) q = V(0.25 + Math.sin(i) * 0.3 * u, 1.4 + u * 2.0, 1.6 + Math.cos(i) * 0.3 * u); // factory smoke up
        else q = V(1.0 + (i % 4) * 0.4 - 0.5, 2.6 - u * 1.8, -0.6 + (i % 5) * 0.3); // absorbed by trees
        place(co2, i, q.x, q.y, q.z, 1); }
      co2.instanceMatrix.needsUpdate = true;
    }
  };
  m.hud = (P) => (P.mode === 'carbon' ? { title: `CO₂ ≈ ${(280 + P.human * 2.2).toFixed(0)} ppm`, lines: ['Plants and oceans absorb CO₂; respiration, decay and burning release it.', `Fossil fuel burning at ${P.human}% → ${P.human > 50 ? 'CO₂ builds up faster than plants can absorb it' : 'balance can be kept with forests'}.`, 'Pre-industrial ≈ 280 ppm; today ≈ 425 ppm.'] }
    : { title: 'The water cycle', lines: ['Evaporation → condensation → precipitation → runoff / groundwater.', 'Transpiration from plants also adds water vapour.', 'Total water on Earth stays the same; it only moves.'] });
  return m;
}
