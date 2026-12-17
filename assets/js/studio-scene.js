// Giris sahnesi: gercekci malzemeli (seramik, buzlu cam, fircalanmis piring, mat kil) nesneler.
// Model dosyasi indirilmez, hepsi kodla cizilir. Kaydirdikca doner ve yukari suzulur, imlece hafifce bakar.
// Giris gorunmuyorsa cizim durur (pil ve isi icin).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const kap = document.getElementById('sahne');
const giris = document.getElementById('giris');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

function webglVar() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

if (kap && webglVar()) {
  const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  cizici.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  cizici.toneMapping = THREE.ACESFilmicToneMapping;
  cizici.toneMappingExposure = 1.05;
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = THREE.PCFSoftShadowMap;
  kap.appendChild(cizici.domElement);

  const sahne = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(cizici);
  sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  sahne.environmentIntensity = 0.9;

  const kamera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const gunes = new THREE.DirectionalLight(0xf2f6ff, 2.2);
  gunes.position.set(4, 6, 5);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(1024, 1024);
  gunes.shadow.radius = 6;
  gunes.shadow.camera.left = -6; gunes.shadow.camera.right = 6; gunes.shadow.camera.top = 6; gunes.shadow.camera.bottom = -6;
  sahne.add(gunes, new THREE.AmbientLight(0xeef4ff, 0.25));

  const grup = new THREE.Group();
  sahne.add(grup);

  // Malzemeler: marka paleti (mavi, acik mavi, lacivert, gumus, buzlu cam)
  const seramik = new THREE.MeshPhysicalMaterial({ color: 0x005eff, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const pudra = new THREE.MeshPhysicalMaterial({ color: 0xc5ddff, roughness: 0.62, sheen: 1, sheenColor: 0xffffff, sheenRoughness: 0.6 });
  const kil = new THREE.MeshStandardMaterial({ color: 0x1d3f8f, roughness: 0.9 });
  const piring = new THREE.MeshPhysicalMaterial({ color: 0xc8d3e6, metalness: 1, roughness: 0.28 });
  const cam = new THREE.MeshPhysicalMaterial({ color: 0xcfe2ff, transmission: 0.92, thickness: 1.2, roughness: 0.22, ior: 1.45, clearcoat: 1, attenuationColor: 0x8fa3b5, attenuationDistance: 1.4 });

  const nesneler = [];
  const ekle = (geo, mat, x, y, z, s, hiz) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.setScalar(s);
    m.castShadow = true;
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    grup.add(m);
    nesneler.push({ m, x, y, hiz, faz: Math.random() * Math.PI * 2 });
    return m;
  };
  ekle(new THREE.SphereGeometry(1, 64, 48), seramik, 1.2, 0.3, 0, 0.95, 0.6);
  ekle(new THREE.TorusGeometry(0.8, 0.32, 48, 120), cam, -0.6, 1.1, 0.8, 0.85, 0.8);
  ekle(new THREE.TorusGeometry(0.75, 0.07, 24, 120), piring, 2.4, 1.5, -0.6, 1, 1.1);
  ekle(new RoundedBoxGeometry(1.1, 1.1, 1.1, 6, 0.22), pudra, -0.2, -1.1, -0.4, 0.8, 0.5);
  ekle(new THREE.ConeGeometry(0.6, 1.2, 64), kil, 2.6, -0.9, 0.4, 0.75, 0.7);
  ekle(new THREE.CapsuleGeometry(0.28, 0.9, 12, 32), piring, -1.9, -0.2, -0.8, 0.8, 0.9);

  // Yumusak golge zemini
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.12 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.position.y = -2.4;
  zemin.receiveShadow = true;
  sahne.add(zemin);

  let mobil = false;
  function boyut() {
    const w = kap.clientWidth;
    const h = kap.clientHeight;
    mobil = w < 821;
    cizici.setSize(w, h, false);
    cizici.domElement.style.width = '100%';
    cizici.domElement.style.height = '100%';
    kamera.aspect = w / h;
    // Masaustunde nesneler saga, mobilde ust yariya yerlesir (yazi altta kalir)
    kamera.position.set(mobil ? 0.4 : -2.2, mobil ? -0.9 : 0.1, mobil ? 19 : 13);
    kamera.lookAt(mobil ? 0.4 : -2.2, mobil ? -0.9 : 0.1, 0);
    grup.position.set(mobil ? 0.4 : 1.2, mobil ? 1.2 : 0, 0);
    grup.scale.setScalar(mobil ? 0.85 : 1);
    kamera.updateProjectionMatrix();
  }
  boyut();
  window.addEventListener('resize', boyut);

  const imlec = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    imlec.x = e.clientX / window.innerWidth - 0.5;
    imlec.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  let gorunur = true;
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; }, { threshold: 0 }).observe(giris);

  const saat = new THREE.Clock();
  function kare() {
    requestAnimationFrame(kare);
    if (!gorunur) return;
    const t = azHareket ? 0 : saat.getElapsedTime();
    const kaydir = Math.min(1.5, window.scrollY / window.innerHeight);
    for (const n of nesneler) {
      n.m.rotation.x += 0.0025 * n.hiz;
      n.m.rotation.y += 0.004 * n.hiz;
      n.m.position.y = n.y + Math.sin(t * n.hiz + n.faz) * 0.12 + kaydir * (1.2 + n.hiz);
    }
    grup.rotation.y += ((imlec.x * 0.5 + kaydir * 1.2) - grup.rotation.y) * 0.05;
    grup.rotation.x += ((imlec.y * 0.25) - grup.rotation.x) * 0.05;
    cizici.render(sahne, kamera);
  }
  kare();
}
