// Ana sayfadaki 3D gezegen: Lobby Rush otelleri, Finansim'in binasi ve minibusun ustunde Trek.
// Acik temada gunduz, koyu temada gece; tema degisince gunes batar ya da dogar. Model dosyasi yok, hepsi kodla kurulur.
// Yer ve boyutu CSS'teki .dunya / .gezegen'den okur; acilana kadar (ya da WebGL yoksa) o iki boyutlu hali gorunur.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MODEL, CAM } from './modeller.js';

const YARI = 10; // gezegenin yaricapi (sahne birimi)
const UZAK = 44; // kameranin merkeze uzakligi
const EGIM = 0.36; // kameranin yukaridan bakisi (radyan)
const TUR = 95; // bir tam donus (saniye)
const GECIS = 3.4; // gunduz-gece gecisi (saniye)
const YOL = 0.17; // yolun enlemi
const sinirla = (x) => Math.min(1, Math.max(0, x));
const yumusak = (a, b, x) => { const t = sinirla((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const NOISE = `
float rast(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gur(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(rast(i),rast(i+vec3(1,0,0)),f.x),mix(rast(i+vec3(0,1,0)),rast(i+vec3(1,1,0)),f.x),f.y),mix(mix(rast(i+vec3(0,0,1)),rast(i+vec3(1,0,1)),f.x),mix(rast(i+vec3(0,1,1)),rast(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// Ayni gurultunun JS hali: agaclar denize, yelkenliler karaya dusmesin
const kes = (x) => x - Math.floor(x);
const rast = (x, y, z) => { x = kes(x * 0.3183099 + 0.1) * 17; y = kes(y * 0.3183099 + 0.1) * 17; z = kes(z * 0.3183099 + 0.1) * 17; return kes(x * y * z * (x + y + z)); };
function gur(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), h = (t) => t * t * (3 - 2 * t), a = h(x - i), b = h(y - j), c = h(z - k), m = (p, q, t) => p + (q - p) * t;
  return m(m(m(rast(i, j, k), rast(i + 1, j, k), a), m(rast(i, j + 1, k), rast(i + 1, j + 1, k), a), b), m(m(rast(i, j, k + 1), rast(i + 1, j, k + 1), a), m(rast(i, j + 1, k + 1), rast(i + 1, j + 1, k + 1), a), b), c);
}
/** Kara mi (artı) deniz mi (eksi); yolun cevresi hep kara */
function kara(d) {
  const n = gur(d.x * 2.6 + 7, d.y * 2.6 + 7, d.z * 2.6 + 7) * 0.72 + gur(d.x * 6 + 3, d.y * 6 + 3, d.z * 6 + 3) * 0.28;
  return n - 0.5 + 0.4 * (1 - yumusak(0.16, 0.36, Math.abs(d.z + 0.02)));
}
let tohum = 11;
const sans = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };

/** aci: yol boyunca yer, enlem: kameraya dogru (arti) ya da ufka dogru (eksi) */
function yerlestir(nesne, aci, enlem, olcek, donus = 0, yukari = 0) {
  const ic = new THREE.Group();
  ic.add(nesne);
  nesne.rotation.y = donus;
  nesne.scale.setScalar(olcek);
  nesne.position.y = YARI + yukari;
  ic.rotation.order = 'ZXY';
  ic.rotation.set(enlem, 0, -aci);
  return ic;
}
/** Bir agacin butun parcalarini tek geometride toplar; camlar ayri (gece yanarlar) */
function topla(kokler) {
  const dolu = [], camlar = [];
  let n = 0;
  for (const kok of kokler) {
    kok.updateMatrixWorld(true);
    kok.traverse((m) => {
      if (!m.isMesh) return;
      const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
      const adet = g.attributes.position.count;
      if (!g.index) g.setIndex([...Array(adet).keys()]);
      Object.keys(g.attributes).forEach((a) => a !== 'position' && a !== 'normal' && g.deleteAttribute(a));
      if (m.userData.renk === CAM) {
        const s = m.userData.hep ? 0 : kes(++n * 0.618);
        g.setAttribute('sira', new THREE.BufferAttribute(new Float32Array(adet).fill(s), 1));
        camlar.push(g);
      } else {
        const r = new THREE.Color(m.userData.renk), d = new Float32Array(adet * 3);
        for (let i = 0; i < adet; i++) d.set([r.r, r.g, r.b], i * 3);
        g.setAttribute('color', new THREE.BufferAttribute(d, 3));
        dolu.push(g);
      }
    });
  }
  return { dolu: mergeGeometries(dolu), cam: camlar.length ? mergeGeometries(camlar) : null };
}
/** Her model bir kez kurulur, sonra kopyalanip yerine tasinir (telefonda acilisi kisaltir) */
const kalip = new Map();
function dik(ad, tur, aci, enlem, olcek, donus = 0, yukari = 0) {
  const k = ad + tur;
  if (!kalip.has(k)) kalip.set(k, topla([MODEL[ad](tur)]));
  const bos = new THREE.Object3D(), ic = yerlestir(bos, aci, enlem, olcek, donus, yukari), { dolu, cam } = kalip.get(k);
  ic.updateMatrixWorld(true);
  return { dolu: dolu.clone().applyMatrix4(bos.matrixWorld), cam: cam?.clone().applyMatrix4(bos.matrixWorld) };
}
const nefes = () => globalThis.scheduler?.yield?.() ?? new Promise((c) => setTimeout(c, 0));
// Isik halelerinde renk basamaklari halka halka gorunmesin: her noktaya yarim basamaktan az kum serpilir
const KUM = 'float kum(){return(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}';
/** Isigi ekler ama tuvalin saydamligina dokunmaz: arkadaki CSS gokyuzunun ustune parilti biner */
const parilti = (m) => Object.assign(m, { transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
function yuvarlakIsik() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(1 - i / 10) ** 2.6})`);
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export async function baslat(bolum) {
  const basla = performance.now();
  const trekGelen = new THREE.TextureLoader().loadAsync('assets/img/gezegen/trek.webp');
  trekGelen.catch(() => {});
  const dunyaEl = bolum.querySelector('.dunya'), gezegenEl = bolum.querySelector('.gezegen');
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dar = matchMedia('(max-width: 900px)').matches;
  const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  let oran = Math.min(devicePixelRatio || 1, dar ? 1.75 : 1.5);
  cizici.setPixelRatio(oran);
  cizici.toneMapping = THREE.NeutralToneMapping;
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = THREE.PCFShadowMap;
  cizici.shadowMap.autoUpdate = false; // donus yavas: golgeyi iki karede bir cizmek yeter
  const tuval = cizici.domElement;
  tuval.className = 'sahne3d';
  tuval.setAttribute('aria-hidden', 'true');

  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, 5, 160);
  const pmrem = new THREE.PMREMGenerator(cizici);
  sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const gok = new THREE.HemisphereLight(), ana = new THREE.DirectionalLight();
  ana.castShadow = true;
  ana.shadow.mapSize.set(dar ? 1024 : 2048, dar ? 1024 : 2048);
  ana.shadow.radius = 3;
  ana.shadow.normalBias = 0.05;
  ana.shadow.bias = -0.0005;
  Object.assign(ana.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
  sahne.add(gok, ana);

  const acilis = { value: azHareket ? 1 : 0 }, gece = { value: 0 }, zaman = { value: 0 }, gunesYonu = { value: new THREE.Vector3(1, 1, 0) };
  const donen = new THREE.Group();
  sahne.add(donen);

  // --- Kure: denizler, kumsal, cayir ---
  const kureMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
  kureMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vY;float vKara;${NOISE}`)
      .replace('#include <color_fragment>', `
        vec3 d=normalize(vY);
        float n=gur(d*2.6+7.)*.72+gur(d*6.+3.)*.28;
        vKara=n-.5+.4*(1.-smoothstep(.16,.36,abs(d.z+.02)));
        float e=fwidth(vKara)*.8+.0006;
        vec3 deniz=mix(vec3(.012,.23,.62),vec3(.05,.52,.86),smoothstep(-.12,0.,vKara));
        deniz=mix(deniz,vec3(.5,.86,.95),smoothstep(-.02-e,-.02+e,vKara)*.75);
        vec3 cayir=mix(vec3(.1,.5,.1),vec3(.2,.64,.12),smoothstep(.35,.65,gur(d*9.)));
        vec3 yer=mix(vec3(.93,.72,.34),cayir,smoothstep(.02-e,.02+e,vKara));
        diffuseColor.rgb=mix(deniz,yer,smoothstep(-e,e,vKara));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.22,.8,smoothstep(-.01,.01,vKara));');
  };
  const kure = new THREE.Mesh(new THREE.SphereGeometry(YARI, 128, 96), kureMat);
  kure.receiveShadow = kure.castShadow = true;
  donen.add(kure);

  // --- Yol ve serit cizgileri ---
  function serit(e1, e2, yukseklik, renk, kesik = 0) {
    const p = [], n = [], ix = [], A = 480;
    for (let i = 0; i <= A; i++) for (const e of [e1, e2]) {
      const a = (i / A) * Math.PI * 2, v = [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)];
      p.push(...v.map((x) => x * (YARI + yukseklik))); n.push(...v);
    }
    for (let i = 0; i < A; i++) if (!kesik || i % kesik < kesik / 2) { const k = i * 2; ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    donen.add(m);
  }
  serit(YOL - 0.088, YOL + 0.088, 0.03, '#fff0d0');
  serit(YOL - 0.074, YOL + 0.074, 0.045, '#6a6296');
  serit(YOL - 0.005, YOL + 0.005, 0.06, '#ffffff', 8);

  const seker = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4 });
  const camMat = new THREE.MeshStandardMaterial({ color: CAM, roughness: 0.15 });
  camMat.onBeforeCompile = (s) => {
    s.uniforms.uGece = gece;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sira;varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=sira;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGece;varying float vS;')
      .replace('#include <emissivemap_fragment>', `float yanik=smoothstep(0.,.06,uGece-.35-vS*.6)*step(vS,.88);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02),yanik);totalEmissiveRadiance+=vec3(1.,.5,.1)*1.35*yanik;`);
  };
  const bulutMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const golgeli = (g, m, ust) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; ust.add(o); return o; };
  // Ekran karti programlari modeller kurulurken arkada derlensin: ayni malzemelerle birer kucuk ornek
  const ornek = new THREE.Group(), og = new THREE.BoxGeometry(0.01, 0.01, 0.01);
  og.deleteAttribute('uv');
  og.setAttribute('color', new THREE.BufferAttribute(new Float32Array(72), 3));
  og.setAttribute('sira', new THREE.BufferAttribute(new Float32Array(24), 1));
  for (const m of [seker, camMat, bulutMat]) golgeli(og, m, ornek);
  sahne.add(ornek);
  const derleme = cizici.compileAsync(sahne, kamera);
  sahne.remove(ornek);

  // --- Binalar, agaclar, lambalar ---
  const kokler = [], isikYeri = [], dolu = [];
  const T = Math.PI * 2;
  for (const [i, ad] of ['kasaba', 'sahil', 'finans', 'dag', 'sehir', 'saray'].entries()) {
    await nefes();
    const a = (i / 6) * T + 0.3;
    kokler.push(dik(ad, 0, a, -0.1, 1.42, 0.12, 0.02));
    dolu.push([a, -0.1, 0.24]);
  }
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.5) / 18) * T;
    kokler.push(dik('lamba', 0, a, YOL + 0.105, 1.15, Math.PI / 2));
    isikYeri.push([a, YOL + 0.07]);
    dolu.push([a, YOL + 0.105, 0.05]);
  }
  const yon = new THREE.Vector3();
  const uygun = (a, e, r) => dolu.every(([b, f, s]) => { const da = Math.abs(((a - b + Math.PI * 5) % T) - Math.PI) * Math.cos(e); return Math.hypot(Math.min(da, T - da), e - f) > r + s; });
  async function serp(adlar, adet, e1, e2, olcek, r, deniz = false) {
    for (let i = 0, d = 0; i < adet && d < adet * 40; d++) {
      const a = sans() * T, e = e1 + sans() * (e2 - e1);
      yon.set(Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e));
      const k = kara(yon);
      if ((deniz ? k > -0.05 : k < 0.04) || (Math.abs(e - YOL) < 0.12 + r * 0.6) || !uygun(a, e, r)) continue;
      { const ad = adlar[i % adlar.length]; kokler.push(dik(ad, ad === 'ev' ? i % 5 : 0, a, e, olcek * (0.85 + sans() * 0.35), (sans() - 0.5) * 0.9)); }
      dolu.push([a, e, r]);
      if (++i % 6 === 0) await nefes();
    }
  }
  await serp(['tepe'], 5, -0.5, -0.34, 1.5, 0.15);
  await serp(['ev'], 12, 0.42, 1.05, 1.15, 0.09);
  await serp(['yelkenli'], 9, 0.4, 1.1, 0.9, 0.08, true);
  await serp(['agac', 'cam', 'palmiye', 'agac', 'cam'], 70, -0.42, 1.15, 0.85, 0.055);
  await serp(['cicek'], 34, 0.02, 0.8, 0.5, 0.035);
  await nefes();
  const parca = { dolu: mergeGeometries(kokler.map((k) => k.dolu)) };
  const camlar = kokler.flatMap((k) => k.cam ?? []);
  // Pencereler tek tek yansin: her cam kutusuna ayri sira
  parca.cam = mergeGeometries(camlar);
  { const o = parca.cam.attributes.sira.array; let bas = 0; camlar.forEach((g, j) => { const n = g.attributes.sira.count; for (let i = 0; i < n; i++) o[bas + i] = kes(o[bas + i] + j * 0.381); bas += n; }); }
  await nefes();
  golgeli(parca.dolu, seker, donen);
  golgeli(parca.cam, camMat, donen);

  // --- Lambalarin ve binalarin yerdeki isigi ---
  await nefes();
  const isikDoku = yuvarlakIsik();
  const yerIsigi = (liste) => mergeGeometries(liste.map(([a, e, w, h, dx = 0]) => {
    const g = new THREE.PlaneGeometry(w, h, 6, 6).rotateX(-Math.PI / 2).translate(dx, 0, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.sqrt(YARI * YARI - x * x - z * z) + 0.09); }
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(e, 0, -a, 'ZXY')));
    return g;
  }));
  const lambaMat = parilti(new THREE.MeshBasicMaterial({ map: isikDoku, color: '#ffb457', opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }));
  donen.add(new THREE.Mesh(yerIsigi([...isikYeri.map(([a, e]) => [a, e - 0.02, 3.2, 3.2]), ...Array.from({ length: 6 }, (_, i) => [(i / 6) * T + 0.3, 0.04, 4.2, 2.6])]), lambaMat));

  // --- Lamba ve kapilarin havadaki parlamasi ---
  const pg = new THREE.BufferGeometry(), py = [], pb = [];
  const m4 = new THREE.Matrix4(), v3 = new THREE.Vector3();
  const nur = (a, e, y, z, boy) => { m4.makeRotationFromEuler(new THREE.Euler(e, 0, -a, 'ZXY')); py.push(...v3.set(0, YARI + y, z).applyMatrix4(m4)); pb.push(boy); };
  for (let i = 0; i < 18; i++) nur(((i + 0.5) / 18) * T, YOL + 0.105, 1.1, -0.3, 2.3);
  for (let i = 0; i < 6; i++) nur((i / 6) * T + 0.3, -0.1, 1, 1.2, 5.5);
  pg.setAttribute('position', new THREE.Float32BufferAttribute(py, 3)); pg.setAttribute('boy', new THREE.Float32BufferAttribute(pb, 1));
  const nurMat = parilti(new THREE.ShaderMaterial({
    uniforms: { uD: { value: isikDoku }, uK: { value: 1 }, uGuc: { value: 0 } },
    vertexShader: 'attribute float boy;uniform float uK;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=boy*uK/-p.z;}',
    fragmentShader: 'uniform sampler2D uD;uniform float uGuc;void main(){gl_FragColor=vec4(1.,.66,.28,texture2D(uD,gl_PointCoord).a*uGuc);}',
  }));
  donen.add(new THREE.Points(pg, nurMat));

  // --- Bulutlar: alcaktakiler gezegenle doner, yuksektekiler gokte suzulur (yaziya varmadan kaybolur) ---
  const bulutlar = new THREE.Group();
  golgeli(topla([0, 1, 2, 3, 4].map((i) => yerlestir(MODEL.bulut(), (i / 5) * T + sans() * 0.5, 0.86 + sans() * 0.2, 0.6 + sans() * 0.25, 0, 1.9))).dolu, bulutMat, bulutlar);
  sahne.add(bulutlar);
  const bulutG = topla([MODEL.bulut()]).dolu;
  // [baslangic acisi, bitis acisi, faz, enlem, yukseklik, boy]: biri Trek'in solunda, ikisi saginda
  const yuksek = [[0.56, 0.24, 0.3, -0.34, 5.4, 0.8], [-0.2, -0.62, 0.15, -0.6, 7.6, 0.75], [-0.34, -0.7, 0.62, -0.2, 6, 0.55]].map(([z1, z2, faz, e, y, boy]) => {
    const g = new THREE.Group(), m = golgeli(bulutG, bulutMat, g);
    m.position.y = YARI + y; g.rotation.order = 'ZXY'; g.rotation.x = e; sahne.add(g);
    return { g, m, faz, boy, z1, z2 };
  });

  // --- Minibus ve Trek: gezegen altlarinda doner ---
  const arac = new THREE.Group();
  const mini = topla([yerlestir(MODEL.minibus(), 0, YOL, 1.05, 0, 0.05)]);
  golgeli(mini.dolu, seker, arac);
  mini.cam.attributes.sira.array.fill(0);
  golgeli(mini.cam, camMat, arac);
  const trekDoku = await trekGelen;
  trekDoku.colorSpace = THREE.SRGBColorSpace;
  trekDoku.anisotropy = 4;
  const trekMat = new THREE.MeshBasicMaterial({ map: trekDoku, transparent: true, toneMapped: false });
  const trek = new THREE.Mesh(new THREE.PlaneGeometry(2.94, 3.2), trekMat);
  trek.castShadow = true;
  trek.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: trekDoku, alphaTest: 0.5, side: THREE.DoubleSide });
  const trekYeri = new THREE.Group();
  trekYeri.rotation.x = YOL;
  trek.position.set(-0.05, YARI + 1.88 * 1.05 + 1.56, 0);
  trekYeri.add(trek);
  arac.add(trekYeri);
  const farMat = parilti(new THREE.MeshBasicMaterial({ map: isikDoku, color: '#ffe3a0', opacity: 0, polygonOffset: true, polygonOffsetFactor: -3 }));
  arac.add(new THREE.Mesh(yerIsigi([[0.27, YOL, 4.6, 1.9]]), farMat));
  sahne.add(arac);

  // --- Hava: kenar isimasi, gunes, ay, yildizlar ---
  const havaMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uGunes: gunesYonu, uRenk: { value: new THREE.Color() }, uGuc: { value: 1 } }, side: THREE.BackSide,
    vertexShader: 'varying vec3 vN,vP;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: KUM + 'uniform vec3 uGunes,uRenk;uniform float uGuc;varying vec3 vN,vP;void main(){float k=max(0.,-dot(normalize(vN),normalize(cameraPosition-vP)));float g=.3+.7*smoothstep(-.35,.85,dot(normalize(vN),normalize(uGunes)));gl_FragColor=vec4(uRenk,max(0.,pow(smoothstep(0.,.56,k),2.2)*g*uGuc+kum()));}',
  });
  sahne.add(new THREE.Mesh(new THREE.SphereGeometry(YARI * 1.17, 64, 48), havaMat));
  const nokta = (renk, boy) => {
    const m = new THREE.SpriteMaterial({ color: renk, transparent: true, depthWrite: false, toneMapped: false });
    m.defines = { USE_UV: '' };
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KUM).replace('#include <map_fragment>', 'diffuseColor.a=max(0.,diffuseColor.a*pow(max(0.,1.-2.*length(vUv-.5)),2.6)+kum());'); };
    const s = new THREE.Sprite(m);
    s.scale.setScalar(boy);
    sahne.add(s);
    return s;
  };
  const hale = nokta('#ffe2b4', 46), gunesIsik = nokta('#fff3d6', 11), ayIsik = nokta('#9db8ff', 11);
  const gunes = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: '#fffbe9', toneMapped: false, transparent: true, depthWrite: false }));
  const ay = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 28), new THREE.MeshBasicMaterial({ toneMapped: false }));
  ay.material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vY;${NOISE}`).replace('#include <color_fragment>', 'float l=.12+.95*smoothstep(-.25,.7,dot(vY,normalize(vec3(.75,.35,.6))));diffuseColor.rgb=vec3(.93,.92,.86)*l*(.78+.22*smoothstep(.35,.55,gur(vY*3.1+2.)));');
  };
  sahne.add(gunes, ay);
  const YS = 420, yp = new Float32Array(YS * 3), yb = new Float32Array(YS);
  for (let i = 0; i < YS; i++) { yp.set([sans() * 2 - 1, sans() * 2 - 1, 0], i * 3); yb[i] = sans(); }
  const yg = new THREE.BufferGeometry();
  yg.setAttribute('position', new THREE.BufferAttribute(yp, 3)); yg.setAttribute('b', new THREE.BufferAttribute(yb, 1));
  const yildizMat = parilti(new THREE.ShaderMaterial({
    uniforms: { uGece: gece, uAc: acilis, uZ: zaman, uO: { value: oran } },
    vertexShader: 'attribute float b;uniform float uZ,uO;varying float vP;void main(){vP=(.35+.65*b)*(.72+.28*sin(uZ*(.6+b*1.8)+b*60.));gl_Position=vec4(position.xy,.9999,1.);gl_PointSize=(1.2+pow(b,6.)*2.6)*uO;}',
    fragmentShader: 'uniform float uGece,uAc;varying float vP;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.86,.91,1.,(1.-smoothstep(.45,1.,d))*vP*smoothstep(.45,1.,uGece)*uAc);}',
  }));
  const yildiz = new THREE.Points(yg, yildizMat);
  yildiz.frustumCulled = false;
  yildiz.renderOrder = -5; gunes.renderOrder = -2; hale.renderOrder = -4; gunesIsik.renderOrder = -3; ayIsik.renderOrder = -3;
  sahne.add(yildiz);

  // --- Yerlesim: CSS'teki gezegenin yeri ve capi ---
  let G = 1, B = 1, yaricap = 1;
  const sag = new THREE.Vector3(), ustY = new THREE.Vector3(), geri = new THREE.Vector3();
  function olc() {
    const k = bolum.getBoundingClientRect(), d = dunyaEl.getBoundingClientRect();
    G = Math.round(k.width); B = Math.round(k.height); yaricap = gezegenEl.offsetWidth / 2;
    const cx = d.left - k.left, cy = d.top - k.top + yaricap;
    cizici.setSize(G, B, false);
    kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((B * YARI) / (2 * UZAK * yaricap)));
    kamera.aspect = G / B;
    kamera.position.set(0, Math.sin(EGIM) * UZAK, Math.cos(EGIM) * UZAK);
    kamera.lookAt(0, 0, 0);
    kamera.setViewOffset(G, B, G / 2 - cx, B / 2 - cy, G, B);
    kamera.updateMatrixWorld();
    nurMat.uniforms.uK.value = (B * oran) / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
    kamera.matrixWorld.extractBasis(sag, ustY, geri);
    trek.rotation.x = -(EGIM + YOL) * 0.35;
  }
  /** Gezegenin arkasinda, ekranda (x, y) yaricap uzakligindaki nokta */
  const arkada = (x, y, derin, hedef) => { const u = (UZAK + derin) / UZAK; return hedef.set(0, 0, 0).addScaledVector(sag, x * YARI * u).addScaledVector(ustY, y * YARI * u).addScaledVector(geri, -derin); };

  // --- Isik: 0 gunduz, 1 gece ---
  const c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color();
  const karis = (hedef, a, b, t) => hedef.copy(c1.set(a)).lerp(c2.set(b), t);
  const p = new THREE.Vector3();
  function isik(t) {
    gece.value = t;
    const batis = Math.sin(Math.PI * sinirla(t / 0.85)) ** 1.3, gun = 1 - yumusak(0.42, 0.72, t), aysa = yumusak(0.6, 1, t);
    // Gokyuzu: gunduz, gun batimi, gece. Uclarda CSS'teki renkler gecerli
    if (t > 0 && t < 1) {
      const orta = t < 0.45;
      const a = orta ? t / 0.45 : (t - 0.45) / 0.55;
      bolum.style.setProperty('--gok-ust', '#' + karis(c3, orta ? '#4aa5f5' : '#3d4a9c', orta ? '#3d4a9c' : '#0a1230', a).getHexString());
      bolum.style.setProperty('--gok-alt', '#' + karis(c3, orta ? '#c4eeff' : '#f79a72', orta ? '#f79a72' : '#2b3a86', a).getHexString());
    } else { bolum.style.removeProperty('--gok-ust'); bolum.style.removeProperty('--gok-alt'); }
    const gx = dar ? 0.72 : 0.6, gy = 1.3 - 0.95 * yumusak(0, 0.75, t);
    arkada(gx, gy, 24, p);
    gunes.position.copy(p); gunes.quaternion.copy(kamera.quaternion); gunesIsik.position.copy(p); hale.position.copy(p);
    gunes.visible = t < 0.75;
    karis(gunes.material.color, '#fffbe2', '#ffb066', batis);
    karis(gunesIsik.material.color, '#fff6d2', '#ff8a3c', batis); gunesIsik.material.opacity = (0.85 - 0.1 * batis) * gun;
    karis(hale.material.color, '#fff0cb', '#ff8450', batis); hale.material.opacity = (0.6 + 0.32 * batis) * gun;
    arkada(dar ? 0.66 : 0.6, 0.7 + 0.72 * aysa, 26, p);
    ay.position.copy(p); ayIsik.position.copy(p); ay.visible = ayIsik.visible = aysa > 0.01; ayIsik.material.opacity = 0.42 * aysa;
    // Ana isik: gunduz sagdan gunes, gece ay
    if (t < 0.68) ana.position.set(20, 17 - 14 * yumusak(0, 0.6, t), 13); else ana.position.set(18, 20, 6);
    gunesYonu.value.copy(ana.position).normalize();
    if (t < 0.68) karis(ana.color, '#ffe6bd', '#ff8d48', batis); else ana.color.set('#8fb0ff');
    ana.intensity = t < 0.68 ? 3 * (1 - yumusak(0.35, 0.68, t)) : 0.95 * yumusak(0.68, 1, t);
    karis(gok.color, '#dff1ff', '#4f68cc', t); karis(gok.groundColor, '#9ccfb0', '#15183f', t);
    gok.intensity = 1 - 0.62 * t;
    sahne.environmentIntensity = 0.42 - 0.35 * t;
    karis(havaMat.uniforms.uRenk.value, '#fff3d0', '#4f74e8', t); havaMat.uniforms.uGuc.value = 0.95 - 0.35 * t;
    karis(trekMat.color, '#ffffff', '#a4acdf', t);
    lambaMat.opacity = 0.85 * yumusak(0.4, 0.75, t); farMat.opacity = yumusak(0.4, 0.7, t); nurMat.uniforms.uGuc.value = 0.5 * yumusak(0.4, 0.8, t);
  }

  // --- Dongu ---
  const temaGece = () => document.documentElement.getAttribute('data-theme') === 'dark';
  let hedef = temaGece() ? 1 : 0, t = hedef, aci = 0.62, son = 0, gorunur = true, istek = 0, yavas = 0, sayac = 0, kareNo = 0;
  const durum = { kareler: [], hazir: 0 };
  function ciz(dt) {
    // Duran resimden harekete yumusak gecis
    acilis.value = Math.min(1, acilis.value + dt / 1.6);
    const tdt = dt;
    dt *= acilis.value;
    aci += (dt * T) / TUR; zaman.value += dt;
    donen.rotation.z = aci; bulutlar.rotation.z = aci * 0.8;
    for (const b of yuksek) { const f = kes(b.faz + zaman.value / 110); b.g.rotation.z = b.z1 + (b.z2 - b.z1) * f; b.m.scale.setScalar(Math.max(0.001, b.boy * yumusak(0, 0.12, f) * (1 - yumusak(0.88, 1, f)))); }
    arac.position.y = azHareket ? 0 : Math.sin(zaman.value * 9) * 0.035;
    if (t !== hedef) { const a = azHareket ? 1 : tdt / GECIS; t = hedef > t ? Math.min(hedef, t + a) : Math.max(hedef, t - a); isik(t); }
    cizici.shadowMap.needsUpdate = ++kareNo % 2 === 0 || tdt === 0;
    cizici.render(sahne, kamera);
  }
  function kare(simdi) {
    istek = 0;
    if (!gorunur || document.hidden) return;
    const ham = son ? simdi - son : 16;
    if (dar && son && ham < 28) { iste(); return; } // telefonda saniyede 30 kare: pil ve isi
    son = simdi;
    ciz(Math.min(ham, 60) / 1000);
    durum.kareler.push(ham); if (durum.kareler.length > 240) durum.kareler.shift();
    // Yavas ekran kartinda cozunurluk kademe kademe duser
    if (++sayac > 20) { yavas = yavas ? yavas * 0.94 + ham * 0.06 : ham; if (sayac > 80 && yavas > (dar ? 42 : 26) && oran > 0.8) { oran = Math.max(0.75, oran * 0.8); cizici.setPixelRatio(oran); yildizMat.uniforms.uO.value = oran; olc(); sayac = 0; yavas = 0; } }
    if (!azHareket) iste();
  }
  const iste = () => { if (!istek) istek = requestAnimationFrame(kare); };
  olc(); isik(t);
  durum.kurulum = performance.now() - basla;
  await derleme;
  await cizici.compileAsync(sahne, kamera);
  // Yuklenirken tema degistiyse guncel olaniyla basla
  hedef = t = temaGece() ? 1 : 0; isik(t);
  ciz(0);
  bolum.querySelector('.gok').after(tuval);
  bolum.classList.add('uc-boyut'); // resim ayni karede yerini tuvale birakir
  durum.hazir = performance.now();
  new ResizeObserver(() => { olc(); ciz(0); }).observe(bolum);
  new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; son = 0; if (gorunur) iste(); }).observe(bolum);
  document.addEventListener('visibilitychange', () => { son = 0; iste(); });
  addEventListener('ys-theme-change', () => { hedef = temaGece() ? 1 : 0; if (!azHareket && t !== hedef) isik(Math.min(0.999, Math.max(0.001, t))); son = 0; iste(); });
  tuval.addEventListener('webglcontextlost', () => bolum.classList.remove('uc-boyut'));
  // Acilis resimleri icin (README): gezegenin merkezinden r birimiyle [x0, x1, y0, y1] penceresi, saydam zeminli ham noktalar
  durum.afis = (r, x0, x1, y0, y1) => {
    const w = Math.round((x1 - x0) * r), h = Math.round((y1 - y0) * r), gl = cizici.getContext(), n = new Uint8Array(w * h * 4);
    cizici.setPixelRatio(1); cizici.setSize(w, h, false);
    kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((h * YARI) / (2 * UZAK * r)));
    kamera.aspect = w / h;
    kamera.setViewOffset(w, h, w / 2 + x0 * r, h / 2 - y1 * r, w, h);
    nurMat.uniforms.uK.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)));
    yildiz.visible = false; aci = 0.62; zaman.value = 0; ciz(0);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, n);
    return { w, h, n };
  };
  Object.assign(durum, { bilgi: cizici.info, oran: () => oran, ayarla: (a, x) => { aci = a; if (x !== undefined) { hedef = t = x; isik(x); } ciz(0); } });
  return durum;
}
