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
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  // Güneş Işığı ve Gündüz Dolgu Işığı
  const sunLight = new THREE.DirectionalLight(0xfff8eb, currentTheme === 'dark' ? 3.2 : 3.5);
  sunLight.position.set(4.2, 2.8, 4.2);
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(
    0xe0f2fe,
    0x93c5fd,
    currentTheme === 'dark' ? 0.32 : 2.15
  );
  scene.add(hemiLight);

  // Uzay Yıldızları (Sadece Koyu Modda Görünür)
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

  // Güneş Hüzmesi
  function createSunFlareTexture(isLightMode) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const cx = 256;
    const cy = 256;

    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 250);
    if (isLightMode) {
      grad.addColorStop(0, 'rgba(255, 224, 130, 0.85)');
      grad.addColorStop(0.28, 'rgba(253, 211, 105, 0.42)');
      grad.addColorStop(0.6, 'rgba(147, 197, 253, 0.22)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 252, 240, 0.92)');
      grad.addColorStop(0.22, 'rgba(254, 240, 195, 0.45)');
      grad.addColorStop(0.55, 'rgba(186, 230, 253, 0.14)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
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
      if (isLightMode) {
        rayGrad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
        rayGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.14)');
        rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else {
        rayGrad.addColorStop(0, 'rgba(255, 250, 235, 0.35)');
        rayGrad.addColorStop(0.55, 'rgba(255, 245, 220, 0.08)');
        rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(len, -24);
      ctx.lineTo(len, 24);
      ctx.lineTo(0, 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    return new THREE.CanvasTexture(canvas);
  }

  const darkFlareTex = createSunFlareTexture(false);
  const lightFlareTex = createSunFlareTexture(true);

  const sunSpriteMat = new THREE.SpriteMaterial({
    map: currentTheme === 'dark' ? darkFlareTex : lightFlareTex,
    transparent: true,
    opacity: currentTheme === 'dark' ? 0.8 : 0.95,
    blending: currentTheme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false
  });
  const sunSprite = new THREE.Sprite(sunSpriteMat);
  sunSprite.scale.set(isMobile ? 5.2 : 7.6, isMobile ? 5.2 : 7.6, 1);
  sunSprite.position.set(isMobile ? 1.55 : 3.35, isMobile ? 1.55 : 1.85, -1.1);
  scene.add(sunSprite);

  // Dünya Pivot Grubu
  const earthPivot = new THREE.Group();
  earthPivot.position.set(isMobile ? 0 : 1.65, isMobile ? 0.48 : -0.02, 0);
  scene.add(earthPivot);

  let glbModel = null;
  let glbMixer = null;
  const emissiveMaterials = [];

  let fallbackEarth = null;
  let fallbackClouds = null;

  function updateModelTheme(isDark) {
    emissiveMaterials.forEach((mat) => {
      // Koyu modda gece şehir ışıkları parlar, gündüz modunda kısılır
      mat.emissiveIntensity = isDark ? 1.8 : 0.15;
    });
  }

  function buildFallbackEarth() {
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    const baseTexUrl = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/';

    const colorMap = texLoader.load(`${baseTexUrl}earth_atmos_2048.jpg`);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    const bumpMap = texLoader.load(`${baseTexUrl}earth_normal_2048.jpg`);
    const specMap = texLoader.load(`${baseTexUrl}earth_specular_2048.jpg`);
    const cloudsMap = texLoader.load(`${baseTexUrl}earth_clouds_1024.png`);

    const radius = isMobile ? 1.18 : 1.52;
    const segments = isMobile ? 64 : 96;

    fallbackEarth = new THREE.Mesh(
      new THREE.SphereGeometry(radius, segments, segments),
      new THREE.MeshPhongMaterial({
        map: colorMap,
        bumpMap,
        bumpScale: 0.04,
        specularMap: specMap,
        specular: new THREE.Color(0x60a5fa),
        shininess: 22
      })
    );
    fallbackEarth.rotation.z = THREE.MathUtils.degToRad(16);
    earthPivot.add(fallbackEarth);

    fallbackClouds = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.008, segments, segments),
      new THREE.MeshPhongMaterial({
        map: cloudsMap,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      })
    );
    fallbackClouds.rotation.z = THREE.MathUtils.degToRad(16);
    earthPivot.add(fallbackClouds);
  }

  // Sketchfab'dan indirip assets/models/scene.glb olarak koyduğun modeli yükler
  const gltfLoader = new GLTFLoader();
  gltfLoader.load(
    './assets/models/scene.glb',
    (gltf) => {
      glbModel = gltf.scene;

      const box = new THREE.Box3().setFromObject(glbModel);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = (isMobile ? 2.35 : 3.05) / maxDim;

      glbModel.scale.setScalar(scale);
      glbModel.position.sub(center.multiplyScalar(scale));

      // Gece ışıkları (emissiveMap) ve dokuların keskinliğini ayarla
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      glbModel.traverse((child) => {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m.map) m.map.anisotropy = maxAniso;
            if (m.emissiveMap) {
              m.emissiveMap.anisotropy = maxAniso;
              emissiveMaterials.push(m);
            }
          });
        }
      });

      updateModelTheme(currentTheme === 'dark');
      earthPivot.add(glbModel);

      // Modelin içinde gömülü bulut/dönüş animasyonu varsa oynat
      if (gltf.animations && gltf.animations.length > 0) {
        glbMixer = new THREE.AnimationMixer(glbModel);
        gltf.animations.forEach((clip) => {
          const action = glbMixer.clipAction(clip);
          action.timeScale = 0.35; // Zarif, yavaş dönüş hızı
          action.play();
        });
      }
    },
    undefined,
    () => {
      buildFallbackEarth();
    }
  );

  // Tema Değişimi
  window.addEventListener('ys-theme-change', (e) => {
    currentTheme = e.detail?.theme || 'dark';
    const isDark = currentTheme === 'dark';

    fineStars.mat.opacity = isDark ? fineStars.baseOpacity : 0.0;
    brightStars.mat.opacity = isDark ? brightStars.baseOpacity : 0.0;

    sunSpriteMat.map = isDark ? darkFlareTex : lightFlareTex;
    sunSpriteMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    sunSpriteMat.opacity = isDark ? 0.8 : 0.95;
    sunSpriteMat.needsUpdate = true;

    sunLight.intensity = isDark ? 3.2 : 3.5;
    hemiLight.intensity = isDark ? 0.32 : 2.15;
    updateModelTheme(isDark);
  });

  // Yalnızca Tıklayıp Sürükleyince Döndürme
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

    if (!isDragging) {
      autoSpinY += dt * 0.065;
      cloudSpinY += dt * 0.092;
      if (glbMixer) glbMixer.update(dt);
    }

    if (glbModel) {
      // Modelin kendi gömülü animasyonu yoksa kodla yavaşça döndür
      if (!glbMixer) {
        glbModel.rotation.y = autoSpinY + dragRotY;
      } else {
        earthPivot.rotation.y = dragRotY;
      }
    } else {
      if (fallbackEarth) fallbackEarth.rotation.y = autoSpinY + dragRotY;
      if (fallbackClouds) fallbackClouds.rotation.y = cloudSpinY + dragRotY;
    }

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
