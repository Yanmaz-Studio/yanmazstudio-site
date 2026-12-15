import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('canvas-container');

if (container) {
  const isMobile = window.innerWidth < 768;
  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, isMobile ? 7.4 : 5.5);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // Sağ üstten Dünya'ya vuran doğal güneş ışığı
  const sunLight = new THREE.DirectionalLight(0xfff6e5, currentTheme === 'dark' ? 3.5 : 3.9);
  sunLight.position.set(5.2, 3.6, 3.0);
  scene.add(sunLight);

  // Karanlık yüzdeki kıtaların hafifçe seçilebilmesi için düşük ortam ışığı
  const ambientLight = new THREE.AmbientLight(0x1e293b, currentTheme === 'dark' ? 0.38 : 1.05);
  scene.add(ambientLight);

  // 1. Uzay Yıldızları (Koyu Mod)
  function createStarLayer(count, size, opacity) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 22 + Math.random() * 50;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi) - 14;

      const tint = Math.random();
      col[i * 3] = tint > 0.7 ? 0.85 : 1.0;
      col[i * 3 + 1] = tint > 0.7 ? 0.92 : 0.97;
      col[i * 3 + 2] = tint < 0.2 ? 0.88 : 1.0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity: currentTheme === 'dark' ? opacity : 0.0,
      depthWrite: false
    });

    return { points: new THREE.Points(geo, mat), mat, baseOpacity: opacity };
  }

  const fineStars = createStarLayer(isMobile ? 550 : 1200, 0.11, 0.75);
  const brightStars = createStarLayer(isMobile ? 140 : 300, 0.2, 0.95);
  scene.add(fineStars.points);
  scene.add(brightStars.points);

  // 2. Sağ Üst Köşeden Vuran Güneş Işınları
  function createSunFlareTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const cx = 256;
    const cy = 256;

    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 250);
    grad.addColorStop(0, 'rgba(255, 252, 240, 0.92)');
    grad.addColorStop(0.2, 'rgba(254, 240, 195, 0.45)');
    grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.12)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.save();
    ctx.translate(cx, cy);
    const rayAngles = [0.45, 0.7, 0.95, 2.4, 2.75, 3.85];
    rayAngles.forEach((angle, idx) => {
      ctx.save();
      ctx.rotate(angle);
      const len = idx % 2 === 0 ? 255 : 210;
      const rayGrad = ctx.createLinearGradient(0, 0, len, 0);
      rayGrad.addColorStop(0, 'rgba(255, 250, 235, 0.35)');
      rayGrad.addColorStop(0.55, 'rgba(255, 245, 220, 0.08)');
      rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.lineTo(len, -20);
      ctx.lineTo(len, 20);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    return new THREE.CanvasTexture(canvas);
  }

  const sunSpriteMat = new THREE.SpriteMaterial({
    map: createSunFlareTexture(),
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.78 : 1.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const sunSprite = new THREE.Sprite(sunSpriteMat);
  sunSprite.scale.set(isMobile ? 5.0 : 7.2, isMobile ? 5.0 : 7.2, 1);
  sunSprite.position.set(isMobile ? 1.55 : 3.45, isMobile ? 1.55 : 1.9, -0.8);
  scene.add(sunSprite);

  // 3. Dünya Pivot Grubu
  const earthPivot = new THREE.Group();
  earthPivot.position.set(isMobile ? 0 : 1.65, isMobile ? 0.48 : -0.02, 0);
  scene.add(earthPivot);

  let earthMesh = null;
  let cloudsMesh = null;

  function buildPhotorealisticEarth() {
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');

    const baseTexUrl = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/';

    const colorMap = texLoader.load(`${baseTexUrl}earth_atmos_2048.jpg`);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const bumpMap = texLoader.load(`${baseTexUrl}earth_normal_2048.jpg`);
    const specMap = texLoader.load(`${baseTexUrl}earth_specular_2048.jpg`);
    const cloudsMap = texLoader.load(`${baseTexUrl}earth_clouds_1024.png`);
    cloudsMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const radius = isMobile ? 1.18 : 1.52;
    const segments = isMobile ? 64 : 96;

    const earthGeo = new THREE.SphereGeometry(radius, segments, segments);
    const earthMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      map: colorMap,
      bumpMap: bumpMap,
      bumpScale: 0.04,
      specularMap: specMap,
      specular: new THREE.Color(0x475569),
      shininess: 18
    });

    earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.rotation.y = -1.85;
    earthMesh.rotation.x = 0.22;
    earthMesh.rotation.z = THREE.MathUtils.degToRad(16);
    earthPivot.add(earthMesh);

    // Bulut Katmanı
    const cloudGeo = new THREE.SphereGeometry(radius * 1.008, segments, segments);
    const cloudMat = new THREE.MeshPhongMaterial({
      map: cloudsMap,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      shininess: 4
    });
    cloudsMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudsMesh.rotation.y = -1.85;
    cloudsMesh.rotation.x = 0.22;
    cloudsMesh.rotation.z = THREE.MathUtils.degToRad(16);
    earthPivot.add(cloudsMesh);

    // Kalın neon halka yerine sadece güneş vuran ufukta ultra-ince doğal atmosfer kırılması
    const thinAtmoGeo = new THREE.SphereGeometry(radius * 1.015, segments, segments);
    const thinAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        sunDir: { value: new THREE.Vector3(5.2, 3.6, 3.0).normalize() },
        atmoColor: { value: new THREE.Color(0x93c5fd) }
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vNormalView;
        void main() {
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 sunDir;
        uniform vec3 atmoColor;
        varying vec3 vNormalWorld;
        varying vec3 vNormalView;
        void main() {
          float viewDot = clamp(dot(vNormalView, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);
          float rim = pow(1.0 - viewDot, 5.5);
          float sunSide = smoothstep(-0.15, 0.85, dot(vNormalWorld, sunDir));
          gl_FragColor = vec4(atmoColor, rim * sunSide * 0.65);
        }
      `
    });
    earthPivot.add(new THREE.Mesh(thinAtmoGeo, thinAtmoMat));
  }

  // Yerel assets/models/scene.glb varsa onu yükler, yoksa 2K fotorealistik Dünya'yı oluşturur
  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    './assets/models/scene.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = (isMobile ? 2.2 : 2.9) / maxDim;
      model.scale.setScalar(scale);
      model.position.sub(center.multiplyScalar(scale));
      earthPivot.add(model);
    },
    undefined,
    () => {
      buildPhotorealisticEarth();
    }
  );

  // Tema Değişimi
  window.addEventListener('ys-theme-change', (e) => {
    currentTheme = e.detail?.theme || 'dark';
    const isDark = currentTheme === 'dark';

    fineStars.mat.opacity = isDark ? fineStars.baseOpacity : 0.0;
    brightStars.mat.opacity = isDark ? brightStars.baseOpacity : 0.0;
    sunSpriteMat.opacity = isDark ? 0.78 : 1.0;
    sunLight.intensity = isDark ? 3.5 : 3.9;
    ambientLight.intensity = isDark ? 0.38 : 1.05;
  });

  // Yalnızca Tıklayıp Sürükleyince Döndürme (Mouse üzerinden geçerken hareket etmez)
  let isDragging = false;
  let prevPointerX = 0;
  let prevPointerY = 0;
  let dragRotY = 0;
  let dragRotX = 0;
  let scrollProgress = 0;

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, input, textarea, select, summary, label')) return;
    isDragging = true;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - prevPointerX;
    const deltaY = e.clientY - prevPointerY;
    prevPointerX = e.clientX;
    prevPointerY = e.clientY;

    dragRotY += deltaX * 0.006;
    dragRotX = Math.max(-0.65, Math.min(0.65, dragRotX + deltaY * 0.005));
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const mobileNow = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = mobileNow ? 7.4 : 5.5;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let lastTime = performance.now();
  let autoSpinY = -1.85;
  let cloudSpinY = -1.85;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    // Sürükleme yapılmıyorken kendi kendine döner
    if (!isDragging) {
      autoSpinY += dt * 0.065;
      cloudSpinY += dt * 0.092;
    }

    if (earthMesh) earthMesh.rotation.y = autoSpinY + dragRotY;
    if (cloudsMesh) cloudsMesh.rotation.y = cloudSpinY + dragRotY;
    earthPivot.rotation.x = dragRotX;

    fineStars.points.rotation.y += dt * 0.006;
    brightStars.points.rotation.y += dt * 0.009;

    const targetX = isMobile ? 0 : 1.65 - scrollProgress * 3.2;
    const targetY = (isMobile ? 0.48 : -0.02) - scrollProgress * 0.85;

    earthPivot.position.x += (targetX - earthPivot.position.x) * 0.05;
    earthPivot.position.y += (targetY - earthPivot.position.y) * 0.05;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}
