// Lobby Rush'in sembol modelleri (otel-oyunu/scripts/sembol/studyo.ts) sadelestirilmis parcalarla.
// Her parca {g: geometri, renk} olarak toplanir; gezegen.js hepsini tek ag halinde birlestirir.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const CAM = '#6fd3ff';
const R = { altin: '#ffbe00', altinK: '#ff8c00', mor: '#7c3cf5', pembe: '#ff3d7f', yesil: '#22c95a', yesilK: '#0f9f45', mavi: '#1e8bff', turuncu: '#ff7a1a', kirmizi: '#ff2f45', krem: '#fff0d0', beyaz: '#ffffff', griA: '#dcd9ee', kum: '#ffd27a', su: '#25b9f2', cimen: '#52cf3f', gece: '#2b1a5a', ahsap: '#b8703a', ahsapA: '#e0a064' };

function koy(g, renk, o = {}) {
  const m = new THREE.Mesh(g);
  m.userData.renk = renk;
  m.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  m.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  if (o.s) Array.isArray(o.s) ? m.scale.set(...o.s) : m.scale.setScalar(o.s);
  return m;
}
export const kutu = (w, h, d, r, renk, o) => koy(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), renk, o);
export const kure = (r, renk, o) => { const b = r > 0.45 && !Array.isArray(o?.s) ? 18 : r > 0.2 ? 12 : 7; return koy(new THREE.SphereGeometry(r, b, Math.ceil(b * 0.7)), renk, o); };
export const kapsul = (r, boy, renk, o) => koy(new THREE.CapsuleGeometry(r, boy, 2, 7), renk, o);
export function disk(r, h, b, renk, o, ust = r) {
  const p = [new THREE.Vector2(0, -h / 2)];
  for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + (i / 3) * (Math.PI / 2); p.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
  for (let i = 0; i <= 3; i++) { const a = (i / 3) * (Math.PI / 2); p.push(new THREE.Vector2(ust - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
  p.push(new THREE.Vector2(0, h / 2));
  return koy(new THREE.LatheGeometry(p, r > 0.6 ? 32 : 12), renk, o);
}
export const torna = (n, renk, o) => koy(new THREE.LatheGeometry(new THREE.SplineCurve(n.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(8), 16), renk, o);
function levha(s, kal, b, renk, o) {
  const g = new THREE.ExtrudeGeometry(s, { depth: kal, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -kal / 2);
  return koy(g, renk, o);
}
function sekil(n, yuvarla) {
  const s = new THREE.Shape(), L = n.length;
  for (let i = 0; i < L; i++) {
    const a = new THREE.Vector2(...n[(i + L - 1) % L]), b = new THREE.Vector2(...n[i]), c = new THREE.Vector2(...n[(i + 1) % L]);
    const u = a.clone().sub(b), v = c.clone().sub(b), r = Math.min(yuvarla, u.length() / 2.05, v.length() / 2.05);
    const p = b.clone().add(u.setLength(r)), q = b.clone().add(v.setLength(r));
    i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y);
    s.quadraticCurveTo(b.x, b.y, q.x, q.y);
  }
  s.closePath();
  return s;
}
export function grup(p, o = {}) {
  const g = new THREE.Group();
  g.add(...p);
  g.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0);
  g.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  if (o.s) Array.isArray(o.s) ? g.scale.set(...o.s) : g.scale.setScalar(o.s);
  return g;
}

export const agac = (o) => grup([kapsul(0.09, 0.3, R.ahsap, { y: 0.2 }), kure(0.36, '#2fb344', { y: 0.68 }), kure(0.26, '#47d15a', { x: -0.12, y: 0.9, z: 0.08 })], o);
export const cam_ = (o) => grup([kapsul(0.07, 0.2, R.ahsap, { y: 0.12 }), torna([[0.36, 0.2], [0.14, 0.66], [0, 0.72]], '#1f9d50'), torna([[0.28, 0.5], [0.1, 0.95], [0, 1.0]], '#2fbf62')], o);
const cam = (o) => kutu(0.3, 0.34, 0.08, 0.05, CAM, o);
const pencereler = (x, y, z) => y.flatMap((b) => x.map((a) => cam({ x: a, y: b, z })));
const kapi = (z, renk = R.ahsap) => grup([kutu(0.44, 0.62, 0.1, 0.1, renk, { y: 0.31, z }), kure(0.04, R.altin, { x: 0.12, y: 0.3, z: z + 0.07 })]);
const cati = (w, h, d, renk, o) => levha(sekil([[-w / 2, 0], [w / 2, 0], [0, h]], 0.14), d, 0.07, renk, o);
const zemin = (renk, r = 1.35) => disk(r, 0.24, 0.09, renk, { y: -0.12 });

export const MODEL = {
  kasaba: () => grup([
    zemin(R.cimen), kutu(1.35, 1, 1, 0.1, R.krem, { y: 0.5 }), cati(1.66, 0.72, 1.12, R.turuncu, { y: 1 }), kutu(0.24, 0.5, 0.24, 0.05, R.kirmizi, { x: 0.42, y: 1.5, z: -0.1 }), kapi(0.5), cam({ x: -0.45, y: 0.6, z: 0.5 }), cam({ x: 0.45, y: 0.6, z: 0.5 }),
    agac({ x: -0.95, z: 0.4, s: 0.8 }), agac({ x: 0.98, z: 0.25, s: 0.65 })]),
  sahil: () => grup([
    zemin(R.kum), kutu(1.3, 1.3, 0.85, 0.12, R.beyaz, { x: -0.15, y: 0.65, z: -0.2 }), kutu(1.44, 0.18, 0.98, 0.08, R.su, { x: -0.15, y: 1.34, z: -0.2 }), grup([kapi(0.24, R.mavi)], { x: -0.15 }), ...pencereler([-0.6, 0.3], [0.5, 0.96], 0.24), cam({ x: -0.15, y: 0.96, z: 0.24 }),
    kapsul(0.04, 0.8, R.beyaz, { x: 0.8, y: 0.4, z: 0.62 }), torna([[0.62, 0.7], [0.4, 0.95], [0, 1.06]], R.pembe, { x: 0.8, z: 0.62 }), kure(0.17, R.altin, { x: 0.3, y: 0.15, z: 0.95 })]),
  dag: () => grup([
    zemin('#7fcf6a'), torna([[0.95, 0], [0.62, 0.8], [0.12, 1.75], [0, 1.8]], '#8b86a8', { x: 0.35, z: -0.5 }), torna([[0.36, 1.28], [0.12, 1.77], [0, 1.83]], R.beyaz, { x: 0.35, z: -0.5 }), kutu(1.1, 0.72, 0.85, 0.1, R.ahsapA, { x: -0.3, y: 0.36, z: 0.3 }), cati(1.5, 0.82, 0.95, '#c33f2e', { x: -0.3, y: 0.68, z: 0.3 }), grup([kapi(0.74, '#7a4320')], { x: -0.3 }),
    cam({ x: -0.68, y: 0.45, z: 0.73, s: 0.7 }), cam({ x: 0.08, y: 0.45, z: 0.73, s: 0.7 }), cam_({ x: 0.72, z: 0.55 }), cam_({ x: 1.02, z: 0.1, s: 0.8 })]),
  sehir: () => grup([
    zemin('#8f8bb5'), kutu(0.72, 2, 0.72, 0.1, '#6a5cff', { x: -0.42, y: 1, z: -0.15 }), kutu(0.72, 1.4, 0.72, 0.1, '#ff6aa8', { x: 0.46, y: 0.7 }), kutu(0.8, 0.14, 0.8, 0.06, R.altin, { x: -0.42, y: 2.02, z: -0.15 }), kutu(0.8, 0.14, 0.8, 0.06, R.gece, { x: 0.46, y: 1.42 }),
    ...[0.5, 0.92, 1.34, 1.74].flatMap((y) => [-0.58, -0.26].map((x) => kutu(0.2, 0.26, 0.08, 0.04, CAM, { x, y, z: 0.22 }))), ...[0.62, 1.04].flatMap((y) => [0.3, 0.62].map((x) => kutu(0.2, 0.26, 0.08, 0.04, CAM, { x, y, z: 0.37 }))),
    ...[0.5, 0.92, 1.34, 1.74].map((y) => kutu(0.08, 0.26, 0.2, 0.04, CAM, { x: -0.79, y, z: -0.15 })), ...[0.62, 1.04].map((y) => kutu(0.08, 0.26, 0.2, 0.04, CAM, { x: 0.83, y })),
    kapsul(0.03, 0.4, R.griA, { x: -0.42, y: 2.3, z: -0.15 }), kure(0.07, R.kirmizi, { x: -0.42, y: 2.54, z: -0.15 })]),
  saray: () => grup([
    zemin(R.cimen), kutu(1.4, 0.95, 0.85, 0.1, '#ffe2ad', { y: 0.47 }), ...[-0.8, 0.8].flatMap((x) => [disk(0.32, 1.4, 0.05, R.krem, { x, y: 0.7, z: 0.15 }), torna([[0.44, 0], [0.18, 0.42], [0, 0.72]], R.mor, { x, y: 1.36, z: 0.15 }), kure(0.08, R.altin, { x, y: 2.1, z: 0.15 }), cam({ x, y: 0.95, z: 0.46 })]),
    disk(0.44, 0.7, 0.05, R.krem, { y: 1.2, z: -0.1 }), kure(0.46, R.altin, { y: 1.58, z: -0.1, s: [1, 0.85, 1] }), kapsul(0.03, 0.2, R.altinK, { y: 2.05, z: -0.1 }), kure(0.08, R.altin, { y: 2.2, z: -0.1 }), grup([kapi(0.43, R.mor)], { s: [1.2, 1.15, 1] }), cam({ y: 1.25, z: 0.33, s: 0.8 })]),
  // Finansim'in binasi: kendi mavisi ve altini
  finans: () => grup([
    zemin('#a9c8ff'), kutu(1.9, 0.16, 1.2, 0.05, R.krem, { y: 0.08 }), kutu(1.5, 1, 0.8, 0.08, '#0a55cc', { y: 0.62, z: -0.1 }), ...[-0.72, -0.26, 0.26, 0.72].map((x) => disk(0.1, 0.98, 0.03, R.beyaz, { x, y: 0.64, z: 0.42 })), kutu(1.9, 0.16, 1.2, 0.05, R.krem, { y: 1.18 }),
    cati(1.9, 0.6, 1, '#f2cf78', { y: 1.28 }), disk(0.2, 0.1, 0.03, R.altinK, { y: 1.5, z: 0.6, rx: Math.PI / 2 }), kutu(0.3, 0.62, 0.08, 0.05, R.altin, { y: 0.47, z: 0.32 }), cam({ x: -0.49, y: 0.68, z: 0.3 }), cam({ x: 0.49, y: 0.68, z: 0.3 })]),
  palmiye: () => grup([
    ...Array.from({ length: 6 }, (_, i) => disk(0.17, 0.3, 0.06, i % 2 ? R.ahsap : R.ahsapA, { x: Math.sin(i * 0.22) * 0.22, y: 0.12 + i * 0.25 }, 0.2)),
    ...Array.from({ length: 7 }, (_, i) => grup([kure(0.5, i % 2 ? '#1fb04a' : '#3fd45e', { x: 0.52, y: 0.02, s: [1.15, 0.16, 0.42], rz: -0.42 })], { x: 0.2, y: 1.68, ry: (i / 7) * Math.PI * 2 }))]),
  cicek: () => grup([[-0.4, 0.5, R.pembe], [0.42, 0.55, R.altin], [0, 0.85, R.kirmizi]].flatMap(([x, y, r]) => [
    kapsul(0.05, y, R.yesilK, { x: x * 0.8, y: y / 2 }), ...Array.from({ length: 6 }, (_, i) => kure(0.17, r, { x: x + Math.cos(i * 1.047) * 0.2, y: y + Math.sin(i * 1.047) * 0.2, z: 0.12, s: [1, 1, 0.6] })), kure(0.14, r === R.altin ? R.turuncu : R.altin, { x, y, z: 0.2 })])),
  agac: () => grup([agac({}), agac({ x: 0.55, z: 0.3, s: 0.75 })]),
  cam: () => grup([cam_({}), cam_({ x: 0.6, z: -0.2, s: 1.25 }), cam_({ x: 0.3, z: 0.45, s: 0.7 })]),
  tepe: () => grup([torna([[1.15, -0.2], [0.75, 0.8], [0.14, 1.9], [0, 1.96]], '#8b86a8'), torna([[0.44, 1.38], [0.14, 1.92], [0, 1.99]], R.beyaz), torna([[0.8, -0.2], [0.5, 0.5], [0.1, 1.15], [0, 1.2]], '#9f9abd', { x: 0.95, z: 0.2 })]),
  ev: (i = 0) => grup([kutu(0.9, 0.66, 0.7, 0.08, R.krem, { y: 0.33 }), cati(1.12, 0.5, 0.78, [R.kirmizi, R.turuncu, R.mavi, R.mor, '#1fb5a8'][i % 5], { y: 0.66 }), kutu(0.24, 0.4, 0.08, 0.04, R.ahsap, { y: 0.2, z: 0.35 }), cam({ x: -0.28, y: 0.38, z: 0.35, s: 0.65 }), cam({ x: 0.28, y: 0.38, z: 0.35, s: 0.65 })]),
  yelkenli: () => grup([kutu(1.1, 0.26, 0.42, 0.12, R.kirmizi, { y: 0.1 }), kapsul(0.03, 1, R.ahsap, { y: 0.7 }), levha(sekil([[0.06, 0.3], [0.7, 0.3], [0.06, 1.25]], 0.05), 0.02, 0.02, R.beyaz)]),
  lamba: () => grup([kapsul(0.035, 0.95, '#39406b', { y: 0.5 }), kapsul(0.03, 0.26, '#39406b', { x: 0.13, y: 1.02, rz: Math.PI / 2 }), kure(0.11, CAM, { x: 0.28, y: 0.95 })]),
  bulut: () => grup([kure(0.6, R.beyaz), kure(0.48, R.beyaz, { x: -0.68, y: -0.12 }), kure(0.52, R.beyaz, { x: 0.68, y: -0.08 }), kure(0.42, R.beyaz, { x: 0.28, y: 0.36 }), kure(0.3, R.beyaz, { x: 1.15, y: -0.24 }), kure(0.3, R.beyaz, { x: -1.1, y: -0.26 })]),
  minibus: () => grup([
    kutu(2.5, 0.95, 1.1, 0.26, R.altin, { y: 0.78 }), kutu(2.1, 0.72, 1, 0.24, R.beyaz, { x: -0.08, y: 1.42 }), ...[-0.78, -0.2, 0.38].map((x) => kutu(0.46, 0.4, 0.1, 0.08, CAM, { x, y: 1.42, z: 0.48 })), kutu(0.12, 0.44, 0.82, 0.05, CAM, { x: 0.95, y: 1.4 }),
    kutu(2.52, 0.16, 1.12, 0.06, R.pembe, { y: 0.86 }), kure(0.13, CAM, { x: 1.22, y: 0.68, z: 0.34 }), kure(0.13, CAM, { x: 1.22, y: 0.68, z: -0.34 }), ...[-0.72, 0.74].flatMap((x) => [disk(0.34, 0.26, 0.1, R.gece, { x, y: 0.34, z: 0.5, rx: Math.PI / 2 }), disk(0.17, 0.3, 0.05, R.griA, { x, y: 0.34, z: 0.5, rx: Math.PI / 2 })]),
    kutu(0.7, 0.3, 0.5, 0.1, R.ahsap, { x: -0.75, y: 1.9 }), kutu(0.44, 0.24, 0.5, 0.1, R.mavi, { x: 0.72, y: 1.86 })]),
};
