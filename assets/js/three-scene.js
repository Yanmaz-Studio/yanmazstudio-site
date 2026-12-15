import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container');

if (container) {
  const isMobile = window.innerWidth < 768;
  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, isMobile ? 7.2 : 5.6);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

  // Güneş Işığı ve Ortam Işığı
  const sunLight = new THREE.DirectionalLight(0xffffff, currentTheme === 'dark' ? 2.6 : 3.5);
  sunLight.position.set(5, 3, 4);
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, currentTheme === 'dark' ? 1.2 : 0.45);
  rimLight.position.set(-5, -2, -4);
  scene.add(rimLight);

  const ambientLight = new THREE.AmbientLight(0x334155, currentTheme === 'dark' ? 0.55 : 1.1);
  scene.add(ambientLight);

  // 1. Koyu Mod: Arka Plan Uzay Yıldızları
  const starCount = isMobile ? 650 : 1400;
  const starGeo = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    const r = 18 + Math.random() * 45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = r * Math.cos(phi) - 10;

    const tint = 0.8 + Math.random() * 0.2;
    starColors[i * 3] = tint;
    starColors[i * 3 + 1] = tint;
    starColors[i * 3 + 2] = 1.0;
  }

  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

  const starMat = new THREE.PointsMaterial({
    size: isMobile ? 0.14 : 0.16,
    vertexColors: true,
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.92 : 0.0,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // 2. Gündüz Modu: Güneş Işınları (Sunbeams / Lens Glow)
  function createSunbeamTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const cx = 256;
    const cy = 256;

    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 250);
    grad.addColorStop(0, 'rgba(255, 250, 230, 0.95)');
    grad.addColorStop(0.25, 'rgba(253, 224, 71, 0.45)');
    grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.18)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      const rayGrad = ctx.createLinearGradient(0, 0, 250, 0);
      rayGrad.addColorStop(0, 'rgba(255, 252, 235, 0.35)');
      rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(250, -18);
      ctx.lineTo(250, 18);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    return new THREE.CanvasTexture(canvas);
  }

  const sunSpriteMat = new THREE.SpriteMaterial({
    map: createSunbeamTexture(),
    transparent: true,
    opacity: currentTheme === 'light' ? 0.95 : 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sunSprite = new THREE.Sprite(sunSpriteMat);
  sunSprite.scale.set(6.5, 6.5, 1);
  sunSprite.position.set(isMobile ? 1.4 : 3.3, 1.85, -1.2);
  scene.add(sunSprite);

  // 3. Dünya Pivot Grubu
  const earthPivot = new THREE.Group();
  earthPivot.position.set(isMobile ? 0 : 1.75, isMobile ? 0.5 : 0, 0);
  scene.add(earthPivot);

  let earthMesh = null;
  let cloudsMesh = null;

  function buildHDEarth() {
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    // Three.js resmi GitHub deposundaki 2K gezegen kaplamaları (jsDelivr CDN)
    const baseTexUrl = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/';

    const colorMap = texLoader.load(`${baseTexUrl}earth_atmos_2048.jpg`);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = texLoader.load(`${baseTexUrl}earth_normal_2048.jpg`);
    const specMap = texLoader.load(`${baseTexUrl}earth_specular_2048.jpg`);
    const cloudsMap = texLoader.load(`${baseTexUrl}earth_clouds_1024.png`);

    const radius = isMobile ? 1.15 : 1.45;
    const segments = isMobile ? 48 : 72;

    const earthGeo = new THREE.SphereGeometry(radius, segments, segments);
    const earthMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      map: colorMap,
      bumpMap: bumpMap,
      bumpScale: 0.035,
      specularMap: specMap,
      specular: new THREE.Color(0x3b82f6),
      shininess: 22
    });
    earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.rotation.z = THREE.MathUtils.degToRad(23.5);
    earthPivot.add(earthMesh);

    // Bulut Katmanı
    const cloudGeo = new THREE.SphereGeometry(radius * 1.014, segments, segments);
    const cloudMat = new THREE.MeshLambertMaterial({
      map: cloudsMap,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    cloudsMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudsMesh.rotation.z = THREE.MathUtils.degToRad(23.5);
    earthPivot.add(cloudsMesh);

    // Atmosfer Halesi (Fresnel Glow)
    const atmoGeo = new THREE.SphereGeometry(radius * 1.06, segments, segments);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        glowColor: { value: new THREE.Color(0x005EFF) }
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, 1.0) * intensity * 1.35;
        }
      `
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    earthPivot.add(atmoMesh);
  }

  // Önce yerel assets/models/scene.glb varsa onu yükler, yoksa 2K HD Dünya'yı oluşturur
  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    './assets/models/scene.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = (isMobile ? 2.2 : 2.8) / maxDim;
      model.scale.setScalar(scale);
      model.position.sub(center.multiplyScalar(scale));
      earthPivot.add(model);
    },
    undefined,
    () => {
      buildHDEarth();
    }
  );

  // Tema Değişimi (Koyu Mod: Yıldızlar | Gündüz Modu: Güneş Işınları)
  window.addEventListener('ys-theme-change', (e) => {
    currentTheme = e.detail?.theme || 'dark';
    const isDark = currentTheme === 'dark';

    starMat.opacity = isDark ? 0.92 : 0.0;
    sunSpriteMat.opacity = isDark ? 0.0 : 0.95;
    sunLight.intensity = isDark ? 2.6 : 3.5;
    rimLight.intensity = isDark ? 1.2 : 0.45;
    ambientLight.intensity = isDark ? 0.55 : 1.1;
  });

  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  if (!isMobile) {
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    }, { passive: true });
  }

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const mobileNow = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = mobileNow ? 7.2 : 5.6;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    if (earthMesh) earthMesh.rotation.y = elapsed * 0.14;
    if (cloudsMesh) cloudsMesh.rotation.y = elapsed * 0.18;

    earthPivot.rotation.y = mouseX * 0.5;
    earthPivot.rotation.x = mouseY * 0.35;

    starField.rotation.y = elapsed * 0.015;
    if (currentTheme === 'dark') {
      starMat.opacity = 0.82 + Math.sin(elapsed * 2.2) * 0.12;
    } else {
      sunSprite.material.rotation = elapsed * 0.08;
    }

    const targetX = isMobile ? 0 : 1.75 - scrollProgress * 3.3;
    const targetY = (isMobile ? 0.5 : 0) - scrollProgress * 0.85;

    earthPivot.position.x += (targetX - earthPivot.position.x) * 0.05;
    earthPivot.position.y += (targetY - earthPivot.position.y) * 0.05;

    renderer.render(scene, camera);
  }

  animate();
}
