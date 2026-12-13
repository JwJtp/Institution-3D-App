// Class 10 Biology (NCERT): life processes, control & coordination, heredity, our environment.
import * as THREE from 'three';
import { createModel, organicMat, M, glow, glass, blob, tubeAlong, sphere, cyl, V, TAU, clamp, smooth, mulberry } from '../kit.js';
import { label, wideLabel, swarm, place, arrow, setArrow, metal, liquid, plastic } from './scikit.js';

/* ================= LEAF, STOMATA & PHOTOSYNTHESIS ================= */
export function leafStomata() {
  const m = createModel({ view: [0.55, 0.45, 1], zoom: 0.9, floor: true, sliceable: true, sliceAxis: 'z', explodeScale: 1 });
  const W = 5, D = 2.6, rnd = mulberry(3);
  const cut = new THREE.Mesh(new THREE.BoxGeometry(W, 0.12, D), glass(0xc9f7a0, 0.45, { roughness: 0.15 })); cut.position.y = 1.15;
  m.part('cuticle', 'Waxy cuticle + upper epidermis', 'A transparent, waxy layer that lets light in but reduces water loss.', cut, { explode: V(0, 1.0, 0) });
  const pal = new THREE.Group(), pm = organicMat(0x5fbf4a, { transparent: true, opacity: 0.85 }), chl = new THREE.Group(), cm = organicMat(0x1f8a2a, { emissive: 0x0a3a0a, emissiveIntensity: 0.3 });
  for (let x = 0; x < 14; x++) for (let z = 0; z < 7; z++) { const px = -W / 2 + 0.2 + x * 0.35, pz = -D / 2 + 0.2 + z * 0.36; const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.5, 6, 12), pm); c.position.set(px, 0.62, pz); pal.add(c); for (let k = 0; k < 3; k++) chl.add(sphere(0.045, cm, px + (rnd() - 0.5) * 0.18, 0.4 + rnd() * 0.45, pz + (rnd() - 0.5) * 0.18, 8)); }
  m.part('palisade', 'Palisade mesophyll', 'Tall, tightly packed cells just under the upper surface, crowded with chloroplasts. Most photosynthesis happens here.', pal, { explode: V(0, 0.6, 0) });
  m.part('chloro', 'Chloroplasts', 'Contain chlorophyll, the green pigment that absorbs light energy and converts it into chemical energy.', chl, { explode: V(0, 0.6, 0) });
  const spo = new THREE.Group(), sm = organicMat(0x8fd06a, { transparent: true, opacity: 0.75 });
  for (let i = 0; i < 70; i++) { const b = blob(0.17, sm, { s: [1.3, 0.8, 1], amp: 0.1, seed: i, seg: 14 }); b.position.set(-W / 2 + 0.2 + rnd() * (W - 0.4), -0.15 + rnd() * 0.4, -D / 2 + 0.2 + rnd() * (D - 0.4)); spo.add(b); }
  m.part('spongy', 'Spongy mesophyll + air spaces', 'Loosely packed cells with large air spaces. Gases diffuse through these spaces to and from every cell.', spo, { explode: V(0, -0.1, 0) });
  const vein = new THREE.Group(); vein.add(cyl(V(-W / 2, 0.15, 0), V(W / 2, 0.15, 0), 0.22, organicMat(0x6b8fd6, { transparent: true, opacity: 0.7 }), 16)); vein.add(cyl(V(-W / 2, -0.12, 0), V(W / 2, -0.12, 0), 0.16, organicMat(0xffb46b, { transparent: true, opacity: 0.7 }), 16));
  m.part('vein', 'Vein: xylem (blue) & phloem (orange)', 'Xylem brings water from the roots for photosynthesis. Phloem carries away the glucose made (as sucrose) to the rest of the plant.', vein, { explode: V(0, 0, 1.4) });
  const low = new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, D), glass(0xc9f7a0, 0.5)); low.position.y = -0.45;
  m.part('lower', 'Lower epidermis', 'Has many stomata, usually more than the upper surface, which reduces water loss in strong sun.', low, { explode: V(0, -0.9, 0) });
  const stomata = new THREE.Group(), guards = [], gm = organicMat(0x3fa84a, { clearcoat: 0.6 });
  [[-1.4, 0.5], [0.2, -0.6], [1.6, 0.3]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, -0.5, z); const L = blob(0.22, gm, { s: [0.55, 0.45, 1.5], seed: x * 3, amp: 0.04 }), R = L.clone(); g.add(L, R); guards.push([L, R]); stomata.add(g); });
  m.part('stomata', 'Stomata & guard cells', 'Tiny pores. Two kidney-shaped guard cells open the pore when they swell with water and close it when they lose water. CO₂ enters and O₂ and water vapour leave through them.', stomata, { explode: V(0, -1.3, 0) });
  const NG = 60, co2 = swarm(NG, 0.05, glow(0xb0b8c8, 1.2), 8), o2 = swarm(NG, 0.05, glow(0x6affc8, 1.6), 8); m.group.add(co2, o2); co2.userData.noFit = o2.userData.noFit = true;
  const sunR = new THREE.Group(); for (let i = 0; i < 6; i++) sunR.add(cyl(V(-2 + i * 0.8, 2.6, -0.4), V(-1.5 + i * 0.8, 1.25, 0), 0.025, glow(0xffe08a, 2.5, { transparent: true, opacity: 0.7 }))); m.add(sunR); sunR.userData.noFit = true;
  m.param({ id: 'light', label: 'Sunlight', type: 'range', min: 0, max: 100, step: 5, value: 80, unit: '%' });
  m.param({ id: 'water', label: 'Water supply', type: 'range', min: 0, max: 100, step: 5, value: 80, unit: '%' });
  m.param({ id: 'gas', label: 'Show gas exchange', type: 'toggle', value: true });
  const sto = [[-1.4, 0.5], [0.2, -0.6], [1.6, 0.3]];
  m.update = (P, t, dt, st) => {
    const open = clamp(Math.min(P.light, P.water) / 100, 0, 1);
    guards.forEach(([L, R]) => { L.position.x = -0.1 - open * 0.08; R.position.x = 0.1 + open * 0.08; L.rotation.y = open * 0.2; R.rotation.y = -open * 0.2; });
    sunR.children.forEach((r) => (r.material.opacity = (P.light / 100) * 0.7)); sunR.visible = P.light > 0;
    cm.emissiveIntensity = 0.1 + (P.light / 100) * 0.9;
    const show = P.gas && !(st && st._ex > 0.05) && open > 0.05; co2.visible = o2.visible = show;
    if (show) { for (let i = 0; i < NG; i++) { const s = sto[i % 3], u = ((i / NG) + t * 0.18 * open) % 1;
      place(co2, i, s[0] + Math.sin(i) * 0.4 * (1 - u), -1.6 + u * 1.9, s[1] + Math.cos(i) * 0.3 * (1 - u), 1);
      place(o2, i, s[0] + 0.3 + Math.sin(i * 2) * 0.4 * u, 0.3 - u * 1.9, s[1] + Math.cos(i * 2) * 0.3 * u, P.light > 10 ? 1 : 0); }
      co2.instanceMatrix.needsUpdate = o2.instanceMatrix.needsUpdate = true; }
  };
  m.hud = (P) => { const rate = Math.min(P.light, P.water); return { title: `Photosynthesis rate ≈ ${rate}%`, lines: ['6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O (sunlight, chlorophyll)', `Stomata ${rate > 30 ? 'open' : rate > 5 ? 'partly open' : 'closed'}: ${P.water < 30 ? 'low water makes guard cells go limp and close the pores' : 'guard cells are turgid'}.`, 'Grey dots: CO₂ in · Green dots: O₂ out'] }; };
  return m;
}

/* ================= REFLEX ARC ================= */
export function reflexArc() {
  const m = createModel({ view: [0.3, 0.25, 1], zoom: 0.9, floor: true });
  const cord = new THREE.Group(); cord.position.set(2.2, 0.6, 0);
  const white = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.6, 48), organicMat(0xf2e8dc, { transparent: true, opacity: 0.28, depthWrite: false })); cord.add(white);
  const greyS = new THREE.Shape(); greyS.moveTo(0, 0.55); [[0.5, 0.65], [0.62, 0.3], [0.25, 0.05], [0.62, -0.35], [0.45, -0.62], [0, -0.3], [-0.45, -0.62], [-0.62, -0.35], [-0.25, 0.05], [-0.62, 0.3], [-0.5, 0.65], [0, 0.55]].forEach(([x, y]) => greyS.lineTo(x, y));
  const grey = new THREE.Mesh(new THREE.ExtrudeGeometry(greyS, { depth: 2.62, bevelEnabled: false }), organicMat(0x8a6a8a, { emissive: 0x2a102a, emissiveIntensity: 0.4 })); grey.rotation.x = Math.PI / 2; grey.rotation.z = Math.PI / 2; grey.position.y = 1.31; cord.add(grey);
  m.part('cord', 'Spinal cord (grey & white matter)', 'The reflex is processed here, without waiting for the brain. Grey matter (butterfly shape) has nerve cell bodies; white matter has nerve fibres going up to the brain.', cord);
  const hand = new THREE.Group(); const palm = blob(0.45, organicMat(0xf0b89a), { s: [1.4, 0.45, 1.1], seed: 2 }); hand.add(palm);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.45, 6, 10), organicMat(0xf0b89a)); f.rotation.z = Math.PI / 2; f.position.set(-0.85, 0, -0.35 + i * 0.23); hand.add(f); }
  const arm = tubeAlong([V(0.5, 0, 0), V(1.6, -0.1, 0), V(2.4, -0.3, 0)], 0.32, organicMat(0xf0b89a)); hand.add(arm);
  const handG = new THREE.Group(); handG.add(hand); handG.position.set(-2.4, -0.6, 0); m.part('hand', 'Hand (effector: arm muscle)', 'The muscle that pulls the hand away is the effector. The response happens in a fraction of a second.', handG);
  const candle = new THREE.Group(); candle.add(cyl(V(-3.4, -2.0, 0), V(-3.4, -1.2, 0), 0.16, M(0xf4efe0))); const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 16), glow(0xffa030, 3)); flame.position.set(-3.4, -0.95, 0); candle.add(flame);
  m.part('flame', 'Stimulus: hot flame', 'Heat is the stimulus that triggers the reflex.', candle);
  const recep = sphere(0.1, glow(0xffd36b, 1.2), -3.1, -0.68, 0, 16); m.part('rec', 'Receptor (in skin)', 'Heat/pain receptors in the skin of the fingertip detect the stimulus and start a nerve impulse.', recep);
  const sens = tubeAlong([V(-3.1, -0.68, 0), V(-1.8, -0.4, 0.2), V(0, 0.2, 0.4), V(1.4, 0.85, 0.3), V(1.95, 0.7, 0.1)], 0.045, organicMat(0x4ab0ff, { emissive: 0x1a5aaa, emissiveIntensity: 0.3 }));
  const ganglion = sphere(0.14, organicMat(0x4ab0ff), 1.4, 0.85, 0.3); const sg = new THREE.Group(); sg.add(sens, ganglion);
  m.part('sens', 'Sensory neuron', 'Carries the impulse FROM the receptor TO the spinal cord. Its cell body sits in the dorsal root ganglion.', sg);
  const relay = tubeAlong([V(1.95, 0.7, 0.1), V(2.2, 0.55, 0), V(2.45, 0.4, -0.05)], 0.05, organicMat(0xffd36b, { emissive: 0x5a4a00, emissiveIntensity: 0.3 }));
  m.part('relay', 'Relay neuron (in grey matter)', 'Connects the sensory neuron to the motor neuron inside the spinal cord. A copy of the message also goes up to the brain, so you feel the pain a moment later.', relay);
  const mot = tubeAlong([V(2.45, 0.4, -0.05), V(1.6, 0.2, -0.3), V(0, -0.3, -0.4), V(-1.2, -0.55, -0.2)], 0.045, organicMat(0xff6a7a, { emissive: 0x5a0a1a, emissiveIntensity: 0.3 }));
  m.part('motor', 'Motor neuron', 'Carries the command FROM the spinal cord TO the effector muscle in the arm.', mot);
  const brainUp = arrow(V(2.2, 1.9, 0), V(2.2, 3.0, 0), 0x9fb6d8, 0.03); m.add(brainUp); m.add(label('to brain', 2.2, 3.25, 0, 0.26, '#9fb6d8'));
  const imp = sphere(0.12, glow(0xffffff, 4), 0, 0, 0, 16); m.add(imp); imp.userData.noFit = true;
  const path = new THREE.CurvePath(); [sens.userData.curve, relay.userData.curve, mot.userData.curve].forEach((c) => path.add(c));
  m.param({ id: 'touch', label: 'Touch the flame', type: 'action', value: 0 });
  m.param({ id: 'slow', label: 'Slow motion', type: 'toggle', value: true });
  let T = -1, last = 0;
  m.update = (P, t, dt) => {
    if (P.touch !== last) { last = P.touch; T = 0; }
    flame.scale.set(1, 0.9 + 0.15 * Math.sin(t * 18), 1);
    const sp = P.slow ? 0.35 : 1.6;
    if (T >= 0) T += dt * sp;
    const reach = T < 0 ? 0 : T < 0.3 ? T / 0.3 : 1;
    const u = T < 0.3 ? -1 : (T - 0.3) / 1.2;
    imp.visible = u >= 0 && u <= 1; if (imp.visible) path.getPointAt(clamp(u, 0, 1), imp.position);
    const pull = u > 1 ? smooth(1, 1.25, u) : 0;
    handG.position.set(-2.4 - reach * 0.25 * (1 - pull) + pull * 0.6, -0.6 + pull * 1.0, 0); recep.position.set(-3.1 - reach * 0.25 * (1 - pull) + pull * 0.6, -0.68 + pull * 1.0, 0);
    if (u > 2.2) T = -1;
    [sens, relay, mot].forEach((n, i) => { n.material.emissiveIntensity = imp.visible && u * 3 > i && u * 3 < i + 1 ? 1.5 : 0.3; });
  };
  m.hud = () => ({ title: 'Reflex arc', lines: ['Stimulus → receptor → sensory neuron → relay neuron (spinal cord) → motor neuron → effector muscle → response', 'Reflex actions are quick, automatic and involuntary.', 'Click "Touch the flame" to send an impulse.'] });
  return m;
}

/* ================= SEX DETERMINATION ================= */
function chromo(color, isY = false) {
  const g = new THREE.Group(), mm = organicMat(color, { clearcoat: 0.8, emissive: color, emissiveIntensity: 0.15 });
  const arm = (len, ang) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, len, 8, 16), mm); c.rotation.z = ang; c.position.set(Math.sin(-ang) * len * 0.55, Math.cos(ang) * len * 0.55, 0); return c; };
  if (isY) { g.add(arm(0.45, 0.25), arm(0.45, -0.25)); const l = arm(0.2, Math.PI - 0.25), r = arm(0.2, Math.PI + 0.25); g.add(l, r); }
  else { g.add(arm(0.6, 0.35), arm(0.6, -0.35), arm(0.6, Math.PI - 0.35), arm(0.6, Math.PI + 0.35)); }
  g.add(sphere(0.13, M(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.3 }), 0, 0, 0, 12)); return g;
}
export function sexDetermination() {
  const m = createModel({ view: [0, 0.25, 1], zoom: 0.95, floor: true });
  const PINK = 0xff7ab8, BLUE = 0x5aa8ff;
  const mom = new THREE.Group(); mom.position.set(-2.3, 2.3, 0); const mc = sphere(0.95, glass(0xffb0d0, 0.25), 0, 0, 0, 40); mom.add(mc); const x1 = chromo(PINK), x2 = chromo(PINK); x1.position.x = -0.35; x2.position.x = 0.35; mom.add(x1, x2); mom.add(label('Mother: XX', 0, 1.25, 0, 0.32));
  const dad = new THREE.Group(); dad.position.set(2.3, 2.3, 0); const dc = sphere(0.95, glass(0x9fd0ff, 0.25), 0, 0, 0, 40); dad.add(dc); const x3 = chromo(PINK), y1 = chromo(BLUE, true); x3.position.x = -0.35; y1.position.x = 0.35; dad.add(x3, y1); dad.add(label('Father: XY', 0, 1.25, 0, 0.32));
  m.part('mom', 'Mother\'s cell (XX)', 'Women have 22 pairs of autosomes + one pair of sex chromosomes XX. All her eggs carry one X.', mom);
  m.part('dad', 'Father\'s cell (XY)', 'Men have 22 pairs of autosomes + XY. The Y is shorter. Half his sperms carry X and half carry Y.', dad);
  const egg = new THREE.Group(); egg.position.set(-2.3, 0.4, 0); egg.add(sphere(0.45, organicMat(0xffd0a0, { transparent: true, opacity: 0.8 }), 0, 0, 0, 32)); const ex = chromo(PINK); ex.scale.setScalar(0.5); egg.add(ex);
  m.part('egg', 'Egg (always X)', 'Every ovum carries 22 + X.', egg);
  const spX = new THREE.Group(), spY = new THREE.Group();
  [[spX, PINK, false, 1.5], [spY, BLUE, true, 3.1]].forEach(([g, c, y, x]) => { g.position.set(x, 0.4, 0); g.add(sphere(0.22, organicMat(0xe8f0ff), 0, 0, 0, 20)); g.add(tubeAlong([V(0.2, 0, 0), V(0.6, 0.1, 0), V(1.0, -0.1, 0)], 0.03, organicMat(0xe8f0ff))); const ch = chromo(c, y); ch.scale.setScalar(0.35); g.add(ch); });
  m.part('spX', 'Sperm carrying X', '50% of sperms carry 22 + X. If one of these fertilises the egg, the baby is a girl (XX).', spX);
  m.part('spY', 'Sperm carrying Y', '50% of sperms carry 22 + Y. If one of these fertilises the egg, the baby is a boy (XY).', spY);
  const kids = new THREE.Group(); const babyG = (gen, x) => { const g = new THREE.Group(); g.position.set(x, -1.6, 0); g.add(sphere(0.55, glass(gen === 'XX' ? 0xffb0d0 : 0x9fd0ff, 0.35), 0, 0, 0, 32)); const a = chromo(PINK), b = chromo(gen === 'XX' ? PINK : BLUE, gen === 'XY'); a.scale.setScalar(0.4); b.scale.setScalar(0.4); a.position.x = -0.2; b.position.x = 0.2; g.add(a, b); g.add(label(gen === 'XX' ? 'Girl XX' : 'Boy XY', 0, -0.85, 0, 0.3)); return g; };
  const girl = babyG('XX', -1.2), boy = babyG('XY', 1.2); kids.add(girl, boy);
  m.part('kids', 'Zygote → baby', 'The sex of the child is decided by the sperm from the father, not by the mother. Chances are always 50 : 50.', kids);
  const swimmer = new THREE.Group(); m.add(swimmer); swimmer.userData.noFit = true;
  m.param({ id: 'fert', label: 'Fertilise (random sperm)', type: 'action', value: 0 });
  let T = -1, last = 0, pick = 'X', tally = { X: 0, Y: 0 };
  m.update = (P, t, dt) => {
    if (P.fert !== last) { last = P.fert; T = 0; pick = Math.random() < 0.5 ? 'X' : 'Y'; tally[pick]++; }
    [spX, spY].forEach((g, i) => { g.children[1].rotation.x = t * 8; });
    if (T >= 0) T += dt * 0.6;
    const w = pick === 'X' ? spX : spY, home = pick === 'X' ? V(1.5, 0.4, 0) : V(3.1, 0.4, 0), u = clamp(T, 0, 1);
    spX.position.set(1.5, 0.4, 0); spY.position.set(3.1, 0.4, 0);
    if (T >= 0) { w.position.copy(home.lerp(V(-1.9, 0.4, 0), smooth(0, 1, u))); }
    const show = T > 1; girl.visible = !show || pick === 'X'; boy.visible = !show || pick === 'Y';
    girl.scale.setScalar(show && pick === 'X' ? 1.25 : 1); boy.scale.setScalar(show && pick === 'Y' ? 1.25 : 1);
    if (T > 3) T = -1;
    m._tally = tally;
  };
  m.hud = () => { const tl = m._tally || { X: 0, Y: 0 }, n = tl.X + tl.Y; return { title: 'XX × XY → 1 girl : 1 boy', lines: ['Egg 22+X  ×  Sperm 22+X → girl (XX)', 'Egg 22+X  ×  Sperm 22+Y → boy (XY)', n ? `Your trials: ${tl.X} girls, ${tl.Y} boys out of ${n}` : 'Press "Fertilise" a few times to see the 50 : 50 chance.'] }; };
  return m;
}

/* ================= FOOD CHAIN & ENERGY PYRAMID ================= */
export function foodPyramid() {
  const m = createModel({ view: [0.3, 0.35, 1], zoom: 0.75, floor: true, explodeScale: 1 });
  const L = [
    ['prod', 'Producers: grass (T1)', 'Green plants make food by photosynthesis. They capture only about 1% of the sunlight falling on them.', 0x3fa84a, 4.2],
    ['herb', 'Primary consumers: grasshopper (T2)', 'Herbivores that eat plants. Only about 10% of the energy in plants reaches them.', 0x9ad04a, 3.2],
    ['carn1', 'Secondary consumers: frog (T3)', 'Small carnivores that eat herbivores.', 0xe0c040, 2.3],
    ['carn2', 'Tertiary consumers: snake (T4)', 'Larger carnivores. Very little energy is left at this level.', 0xf08a3a, 1.5],
    ['top', 'Top carnivore: eagle (T5)', 'Food chains rarely have more than 4–5 levels because so little energy is left at the top.', 0xe04a5a, 0.8],
  ];
  const slabs = [], dots = [];
  L.forEach(([id, name, info, col, w], i) => {
    const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.62, w * 0.7, 0.55, 4, 1), M(col, { roughness: 0.4, clearcoat: 0.8, transparent: true, opacity: 0.88 })); s.rotation.y = Math.PI / 4; g.add(s);
    g.position.y = i * 0.62; g.add(label(['10,000 J', '1,000 J', '100 J', '10 J', '1 J'][i], w * 0.62 + 0.55, 0, 0, 0.28, '#ffd36b'));
    m.part(id, name, info, g, { explode: V(0, i * 0.35, 0) }); slabs.push(g);
    const pts = swarm(8 * (i + 1), 0.035 + i * 0.008, glow(0xff3a5a, 1.5), 6); g.add(pts); dots.push(pts); pts.userData.noFit = true;
  });
  // icons on each level
  const icon = (i, obj) => { obj.position.y = 0.42; slabs[i].add(obj); };
  const grass = new THREE.Group(); for (let k = 0; k < 14; k++) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 4), organicMat(0x2f9a3a)); b.position.set(Math.cos(k) * (1 + (k % 3) * 0.4), 0, Math.sin(k * 1.7) * 1.1); grass.add(b); } icon(0, grass);
  const hop = blob(0.18, organicMat(0x7ac03a), { s: [2.2, 0.8, 0.8], seed: 1 }); icon(1, hop);
  const frog = blob(0.26, organicMat(0x4a9a4a), { s: [1.3, 0.8, 1.1], seed: 2 }); icon(2, frog);
  const snake = tubeAlong(Array.from({ length: 14 }, (_, k) => V(-0.6 + k * 0.09, 0, Math.sin(k * 0.9) * 0.2)), 0.06, organicMat(0x8a6a2a)); icon(3, snake);
  const eagle = new THREE.Group(); eagle.add(blob(0.15, organicMat(0x5a3a1a), { s: [1.6, 0.8, 0.8], seed: 3 })); [-1, 1].forEach((sgn) => { const wng = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.5), organicMat(0x6a4a2a)); wng.position.z = sgn * 0.3; eagle.add(wng); }); icon(4, eagle);
  const sun = sphere(0.4, glow(0xffd36b, 3), -2.6, 2.6, -1, 32); m.part('sun', 'Sun (energy source)', 'Energy flow is one-way: Sun → producers → consumers. It is lost as heat at every level and never cycles back.', sun);
  m.param({ id: 'mag', label: 'Pesticide biomagnification', type: 'toggle', value: false });
  m.param({ id: 'E', label: 'Energy captured by producers', type: 'range', min: 1000, max: 100000, step: 1000, value: 10000, unit: ' J' });
  m.update = (P, t) => {
    dots.forEach((d, i) => { d.visible = !!P.mag; if (!d.visible) return; const n = d.count, w = L[i][4]; for (let k = 0; k < n; k++) { const a = k * 2.399 + t * 0.2, r = (0.25 + (k / n) * 0.7) * w * 0.45; place(d, k, Math.cos(a) * r, 0.3, Math.sin(a) * r, 1); } d.instanceMatrix.needsUpdate = true; });
    eagle.position.y = 0.6 + Math.sin(t * 2) * 0.1; eagle.children[1].rotation.x = Math.sin(t * 6) * 0.4; eagle.children[2].rotation.x = -Math.sin(t * 6) * 0.4;
  };
  m.hud = (P) => { const e = P.E; return { title: '10% law (Lindeman)', lines: [`Producers ${e.toLocaleString()} J → herbivores ${(e / 10).toLocaleString()} J → frog ${(e / 100).toLocaleString()} J → snake ${(e / 1000).toLocaleString()} J → eagle ${(e / 10000).toLocaleString()} J`, P.mag ? 'Red dots: pesticides (like DDT) are not broken down, so they concentrate at each higher level. Top carnivores (and humans) get the most.' : 'Turn on biomagnification to see harmful chemicals build up up the chain.', 'Our Environment also: ozone layer (O₃) protects us from UV; CFCs destroy it.'] }; };
  return m;
}

/* ================= CELLULAR RESPIRATION PATHWAYS ================= */
export function respiration() {
  const m = createModel({ mode: 'aerobic', view: [0.1, 0.35, 1], zoom: 0.9, floor: true, refit: false });
  const cyto = new THREE.Mesh(new THREE.BoxGeometry(9, 3.6, 3), glass(0xffd6e8, 0.07)); cyto.position.set(0.3, 0.6, 0);
  m.part('cyto', 'Cytoplasm', 'Step 1, glycolysis, happens here in ALL organisms: glucose (6 carbons) is broken into two pyruvate (3 carbons) and a little energy (2 ATP). No oxygen is needed.', cyto, { back: true });
  const mito = new THREE.Group(); mito.position.set(2.6, 0.6, 0);
  const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.95, 2.2, 16, 40), glass(0xff9a52, 0.3)); outer.rotation.z = Math.PI / 2; mito.add(outer);
  const pts = []; for (let i = 0; i <= 14; i++) pts.push(V(-1.4 + i * 0.2, (i % 2 ? 1 : -1) * 0.6, 0)); mito.add(tubeAlong(pts, 0.08, organicMat(0xd9582a)));
  m.part('mito', 'Mitochondrion', 'With oxygen, pyruvate enters the mitochondrion and is broken down completely into CO₂ and water, releasing much more energy (about 36 ATP more). Folded inner membrane = cristae.', mito, { mode: 'aerobic' });
  const yeast = new THREE.Group(); yeast.position.set(2.6, 0.6, 0); yeast.add(blob(0.9, organicMat(0xf0d79a, { transparent: true, opacity: 0.6 }), { seed: 3 })); yeast.add(label('Yeast (no O₂)', 0, 1.3, 0, 0.3));
  m.part('yeast', 'Yeast cell (fermentation)', 'Without oxygen, yeast turns pyruvate into ethanol and CO₂. This is used in making bread (CO₂ makes dough rise) and alcohol.', yeast, { mode: 'yeast' });
  const musc = new THREE.Group(); musc.position.set(2.6, 0.6, 0); for (let i = 0; i < 5; i++) musc.add(cyl(V(-1.2, -0.6 + i * 0.3, 0), V(1.2, -0.6 + i * 0.3, 0), 0.13, organicMat(0xc8404f))); musc.add(label('Muscle (lack of O₂)', 0, 1.1, 0, 0.3));
  m.part('musc', 'Muscle cells during hard exercise', 'When oxygen runs short, muscle cells turn pyruvate into lactic acid. Lactic acid build-up causes muscle cramps.', musc, { mode: 'muscle' });
  const glu = new THREE.Group(); const hex = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 8, 6), M(0xffd36b, { emissive: 0x6a4a00, emissiveIntensity: 0.5 })); glu.add(hex); glu.position.set(-3.4, 0.6, 0); glu.add(label('Glucose C₆', 0, 0.85, 0, 0.3));
  m.part('glu', 'Glucose (6-carbon)', 'The fuel. Comes from food (digested carbohydrates) or photosynthesis.', glu);
  const pyr = new THREE.Group(); [-0.35, 0.35].forEach((y) => { const tri = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 3), M(0xff9a52, { emissive: 0x5a2a00, emissiveIntensity: 0.5 })); tri.position.y = y; pyr.add(tri); }); pyr.position.set(-0.6, 0.6, 0); pyr.add(label('2 Pyruvate C₃', 0, 0.95, 0, 0.3));
  m.part('pyr', 'Pyruvate (3-carbon) × 2', 'The product of glycolysis. What happens next depends on whether oxygen is available.', pyr);
  const NP = 50, prods = swarm(NP, 0.07, glow(0xb0b8c8, 1.4), 8), atp = swarm(60, 0.07, glow(0xffe04a, 2.5), 8); m.group.add(prods, atp); prods.userData.noFit = atp.userData.noFit = true;
  const col = new THREE.Color();
  m.param({ id: 'mode', label: 'Pathway', type: 'buttons', value: 'aerobic', options: [['aerobic', 'Aerobic (O₂)'], ['yeast', 'Yeast'], ['muscle', 'Muscle']] });
  m.param({ id: 'speed', label: 'Speed', type: 'range', min: 0.2, max: 2, step: 0.1, value: 1, unit: '×' });
  let tt = 0;
  m.update = (P, t, dt) => {
    tt += dt * P.speed; const mode = P.mode || m.mode;
    hex.rotation.z = tt; pyr.children.forEach((c, i) => c.isMesh && (c.rotation.z = -tt * (i ? 1 : -1)));
    const colr = mode === 'aerobic' ? 0x9ad8ff : mode === 'yeast' ? 0xffc0f0 : 0xff6a7a; prods.material.color.setHex(colr); prods.material.emissive.setHex(colr);
    for (let i = 0; i < NP; i++) { const u = (i / NP + tt * 0.12) % 1; const a = i * 2.4; place(prods, i, 2.6 + u * 2.4, 0.6 + Math.sin(a) * 0.9 * u, Math.cos(a) * 0.9 * u, 1); }
    prods.instanceMatrix.needsUpdate = true;
    const nATP = mode === 'aerobic' ? 60 : 4;
    for (let i = 0; i < 60; i++) { const u = (i / 60 + tt * 0.08) % 1; const src = i < 4 ? -2.0 : 2.6; place(atp, i, src + Math.cos(i * 1.7) * u * 1.2, 1.5 + u * 1.4, Math.sin(i * 1.7) * u * 1.0, i < nATP ? 1 : 0); }
    atp.instanceMatrix.needsUpdate = true;
  };
  m.hud = (P) => (P.mode === 'yeast' ? { title: 'Anaerobic respiration in yeast', lines: ['Glucose → 2 pyruvate → ethanol + CO₂ + energy (2 ATP)', 'Pink dots: ethanol and CO₂ leaving.', 'Happens in the cytoplasm only.'] }
    : P.mode === 'muscle' ? { title: 'Lack of oxygen in muscles', lines: ['Glucose → 2 pyruvate → lactic acid + energy (2 ATP)', 'Red dots: lactic acid builds up → cramps.', 'Rest and deep breathing bring oxygen back.'] }
      : { title: 'Aerobic respiration', lines: ['Glucose → 2 pyruvate → 6CO₂ + 6H₂O + energy (~38 ATP)', 'Blue dots: CO₂ and water leaving the mitochondrion. Yellow: ATP.', 'ATP is the energy currency of the cell.'] });
  return m;
}
