import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container');

if (container) {
  const isMobile = window.innerWidth < 768;
  let currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, isMobile ? 7.6 : 5.8);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = currentTheme === 'dark' ? 0.5 : 1.15;

  // Güneş Işığı ve Gündüz Dolgu Işığı
  const sunLight = new THREE.DirectionalLight(0xfff8eb, currentTheme === 'dark' ? 3.2 : 3.6);
  sunLight.position.set(4.2, 2.8, 4.5);
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(
    0xe0f2fe,
    0x93c5fd,
    currentTheme === 'dark' ? 0.42 : 2.15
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

  // Sağ Üstten Vuran Güneş Hüzmesi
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

  // Ekran Konum Grubu
  const screenAnchor = new THREE.Group();
  screenAnchor.position.set(isMobile ? 0 : 1.65, isMobile ? 0.45 : 0.0, 0);
  scene.add(screenAnchor);

  // Kendi Merkezi Etrafında Dönen Grup
  const spinPivot = new THREE.Group();
  screenAnchor.add(spinPivot);

  const emissiveMaterials = [];

  function updateModelTheme(isDark) {
    scene.environmentIntensity = isDark ? 0.5 : 1.15;
    emissiveMaterials.forEach((mat) => {
      mat.emissiveIntensity = isDark ? 2.2 : 0.08;
    });
  }

  const texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');
  const dayColorMap = texLoader.load(
    'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/planets/earth_atmos_2048.jpg'
  );
  dayColorMap.colorSpace = THREE.SRGBColorSpace;
  dayColorMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const gltfLoader = new GLTFLoader();
  gltfLoader.load('./assets/models/scene.glb', (gltf) => {
    const glbModel = gltf.scene;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    glbModel.traverse((child) => {
      if (child.isMesh) {
        child.geometry.computeBoundingSphere();
        if (child.geometry.boundingSphere) {
          const offset = child.geometry.boundingSphere.center;
          if (offset.lengthSq() > 0.0001) {
            child.geometry.translate(-offset.x, -offset.y, -offset.z);
          }
        }
        child.position.set(0, 0, 0);

        if (child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            // Modelin kendi normalMap veya emissiveMap UV ayarlarını renk haritasına birebir kopyala
            const refTex = m.emissiveMap || m.normalMap;
            if (!m.map && !m.transparent) {
              const alignedMap = dayColorMap.clone();
              if (refTex) {
                alignedMap.flipY = refTex.flipY;
                alignedMap.wrapS = refTex.wrapS;
                alignedMap.wrapT = refTex.wrapT;
                alignedMap.offset.copy(refTex.offset);
                alignedMap.repeat.copy(refTex.repeat);
                alignedMap.rotation = refTex.rotation;
              } else {
                alignedMap.flipY = false;
              }
              alignedMap.needsUpdate = true;
              m.map = alignedMap;
            } else if (m.map) {
              m.map.anisotropy = maxAniso;
              m.map.colorSpace = THREE.SRGBColorSpace;
            }

            m.color.setHex(0xffffff);
            if (typeof m.metalness === 'number') m.metalness = 0.06;
            if (typeof m.roughness === 'number') m.roughness = 0.75;

            if (m.emissiveMap) {
              m.emissiveMap.anisotropy = maxAniso;
              m.emissiveMap.colorSpace = THREE.SRGBColorSpace;
              if (m.emissive.getHex() === 0x000000) {
                m.emissive.setHex(0xffcf70);
              }
              emissiveMaterials.push(m);
            }
            m.needsUpdate = true;
          });
        }
      }
    });

    glbModel.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(glbModel);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = (isMobile ? 2.25 : 2.95) / maxDim;

    glbModel.position.set(-center.x, -center.y, -center.z);

    const normalizedHolder = new THREE.Group();
    normalizedHolder.scale.setScalar(scale);
    normalizedHolder.add(glbModel);
    spinPivot.add(normalizedHolder);

    updateModelTheme(currentTheme === 'dark');
  });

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

    sunLight.intensity = isDark ? 3.2 : 3.6;
    hemiLight.intensity = isDark ? 0.42 : 2.15;
    updateModelTheme(isDark);
  });

  // Yalnızca Tıklayıp Sürükleyince Tam Kendi Merkezi Etrafında Döndürme
  let isDragging = false;
  let prevPointerX = 0;
  let prevPointerY = 0;
  let scrollProgress = 0;

  const rotQuaternion = new THREE.Quaternion();
  const deltaQuatY = new THREE.Quaternion();
  const deltaQuatX = new THREE.Quaternion();
  const axisY = new THREE.Vector3(0, 1, 0);
  const axisX = new THREE.Vector3(1, 0, 0);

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

    deltaQuatY.setFromAxisAngle(axisY, deltaX * 0.006);
    deltaQuatX.setFromAxisAngle(axisX, deltaY * 0.006);

    rotQuaternion.premultiply(deltaQuatY);
    rotQuaternion.premultiply(deltaQuatX);
    rotQuaternion.normalize();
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
    camera.position.z = mobileNow ? 7.6 : 5.8;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let lastTime = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (!isDragging) {
      deltaQuatY.setFromAxisAngle(axisY, dt * 0.08);
      rotQuaternion.premultiply(deltaQuatY);
      rotQuaternion.normalize();
    }

    spinPivot.quaternion.copy(rotQuaternion);

    fineStars.points.rotation.y += dt * 0.006;
    brightStars.points.rotation.y += dt * 0.009;

    const targetX = isMobile ? 0 : 1.65 - scrollProgress * 2.8;
    screenAnchor.position.x += (targetX - screenAnchor.position.x) * 0.05;
    screenAnchor.position.y = isMobile ? 0.45 : 0.0;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}
