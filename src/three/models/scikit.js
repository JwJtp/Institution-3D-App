// Extra helpers for the Physics / Chemistry / Class 9–10 science models.
import * as THREE from 'three';
import { M, glow, glass, sphere, cyl, V, textSprite } from '../kit.js';

export { textSprite };
export const metal = (c, o = {}) => M(c, Object.assign({ metalness: 0.85, roughness: 0.28, clearcoat: 0.6, sheen: 0 }, o));
export const plastic = (c, o = {}) => M(c, Object.assign({ roughness: 0.35, clearcoat: 0.8, sheen: 0 }, o));
export const liquid = (c, op = 0.55) => M(c, { transparent: true, opacity: op, roughness: 0.05, transmission: 0.4, clearcoat: 1, depthWrite: false, sheen: 0 });

/** A glowing line through points (fat tube so it shows bloom). */
export function beam(points, r, color, k = 2) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(2, points.length * 4), r, 8, false), glow(color, k));
}
/** Straight segment polyline beam (no smoothing). */
export function ray(points, r, color, k = 2.2) {
  const g = new THREE.Group();
  for (let i = 0; i < points.length - 1; i++) g.add(cyl(points[i], points[i + 1], r, glow(color, k), 8));
  return g;
}
/** Arrow from a to b. */
export function arrow(a, b, color, r = 0.04, k = 1.6) {
  const g = new THREE.Group(), d = b.clone().sub(a), len = d.length(), head = Math.min(len * 0.35, r * 6);
  const tip = a.clone().add(d.clone().setLength(len - head));
  g.add(cyl(a, tip, r, glow(color, k)));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, head, 16), glow(color, k));
  cone.position.copy(tip.clone().add(d.clone().setLength(head / 2)));
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(cone); return g;
}
/** Update an existing arrow made with arrow(). */
export function setArrow(g, a, b) {
  const d = b.clone().sub(a), len = Math.max(1e-3, d.length()), r = g.children[0].userData.r, head = Math.min(len * 0.35, r * 6);
  const tip = a.clone().add(d.clone().setLength(len - head));
  const c = g.children[0]; c.position.addVectors(a, tip).multiplyScalar(0.5); c.scale.set(r, Math.max(1e-3, len - head), r);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const cone = g.children[1]; cone.position.copy(tip.clone().add(d.clone().setLength(head / 2))); cone.scale.setScalar(head / (cone.geometry.parameters.height || 1));
  cone.quaternion.copy(c.quaternion);
}
/** Floating text label (always faces camera). */
export function label(text, x, y, z, size = 0.32, color = '#e9f2ff') {
  const s = textSprite(text, { size, color, font: '600 46px Inter, system-ui, sans-serif' }); s.position.set(x, y, z); return s;
}
/** Wide text label for longer strings. */
export function wideLabel(text, x, y, z, h = 0.3, color = '#e9f2ff') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 96;
  const g = c.getContext('2d'); g.font = '600 54px Inter, system-ui, sans-serif'; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.scale.set(h * 10.6, h, 1); s.renderOrder = 10; s.position.set(x, y, z); return s;
}
/** Instanced particle swarm helper. */
export function swarm(n, r, material, seg = 10) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)), material, n);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return im;
}
const _o = new THREE.Object3D();
export function place(im, i, x, y, z, s = 1) { _o.position.set(x, y, z); _o.scale.setScalar(s); _o.rotation.set(0, 0, 0); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); }
/** Glass beaker with optional liquid. Returns {g, liquid}. */
export function beaker(r = 0.8, h = 1.6, liqColor = null, fill = 0.6) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, h, 48, 1, true), glass(0xcfe8ff, 0.18)); g.add(wall);
  const base = new THREE.Mesh(new THREE.CircleGeometry(r * 0.96, 48), glass(0xcfe8ff, 0.3)); base.rotation.x = -Math.PI / 2; base.position.y = -h / 2; g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 48), glass(0xffffff, 0.5)); rim.rotation.x = Math.PI / 2; rim.position.y = h / 2; g.add(rim);
  let liq = null;
  if (liqColor !== null) { liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.9, h * fill, 48), liquid(liqColor)); liq.position.y = -h / 2 + (h * fill) / 2 + 0.01; g.add(liq); }
  return { g, liquid: liq };
}
/** Coil (helix tube). */
export function helix(radius, length, turns, wire, material, axis = 'x') {
  const pts = [];
  const N = Math.round(turns * 32);
  for (let i = 0; i <= N; i++) { const a = (i / N) * turns * Math.PI * 2, u = -length / 2 + (i / N) * length; pts.push(axis === 'x' ? V(u, Math.cos(a) * radius, Math.sin(a) * radius) : V(Math.cos(a) * radius, u, Math.sin(a) * radius)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, N * 2, wire, 8, false), material);
}
export { M, glow, glass, sphere, cyl, V };
