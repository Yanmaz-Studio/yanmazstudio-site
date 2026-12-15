(function () {
  const container = document.getElementById('canvas-container');
  if (!container || typeof THREE === 'undefined') return;

  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, isMobile ? 8.8 : 7.2);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  container.appendChild(renderer.domElement);

  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : 2.2, isMobile ? 0.6 : 0, 0);
  scene.add(group);

  // 1. Inner Translucent Glass Prism
  const coreGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0xC5DDFF,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.42,
    flatShading: true
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  group.add(coreMesh);

  // 2. Compass-Blue Architectural Wireframe
  const wireGeo = new THREE.IcosahedronGeometry(2.0, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x005EFF,
    wireframe: true,
    transparent: true,
    opacity: 0.24
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  group.add(wireMesh);

  // 3. Dual Orbital Rings (Koyu Mavi & Turkuaz/Teal accent from palette)
  const ring1Geo = new THREE.TorusGeometry(2.55, 0.013, 16, 100);
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: 0x004AAD,
    transparent: true,
    opacity: 0.28
  });
  const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
  ring1.rotation.x = Math.PI / 2.5;
  ring1.rotation.y = Math.PI / 6;
  group.add(ring1);

  const ring2Geo = new THREE.TorusGeometry(2.85, 0.009, 16, 100);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x279087,
    transparent: true,
    opacity: 0.22
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = -Math.PI / 5;
  group.add(ring2);

  // 4. Lightweight Depth Particle Field
  const particleCount = isMobile ? 45 : 95;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 9;
    positions[i + 1] = (Math.random() - 0.5) * 7;
    positions[i + 2] = (Math.random() - 0.5) * 5;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x005EFF,
    size: 0.045,
    transparent: true,
    opacity: 0.45
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Studio Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0x005EFF, 1.3);
  dirLight.position.set(5, 6, 5);
  scene.add(dirLight);

  const rimLight = new THREE.DirectionalLight(0x4895DF, 0.9);
  rimLight.position.set(-5, -4, 3);
  scene.add(rimLight);

  // Sync Three.js Materials with Light/Dark Theme
  function syncThemeMaterials(theme) {
    if (theme === 'dark') {
      coreMat.color.setHex(0x1D3F8F);
      coreMat.opacity = 0.52;
      wireMat.color.setHex(0x4895DF);
      wireMat.opacity = 0.32;
      ring1Mat.color.setHex(0x005EFF);
      ring1Mat.opacity = 0.38;
      particleMat.color.setHex(0xC5DDFF);
      particleMat.opacity = 0.55;
    } else {
      coreMat.color.setHex(0xC5DDFF);
      coreMat.opacity = 0.42;
      wireMat.color.setHex(0x005EFF);
      wireMat.opacity = 0.24;
      ring1Mat.color.setHex(0x004AAD);
      ring1Mat.opacity = 0.28;
      particleMat.color.setHex(0x005EFF);
      particleMat.opacity = 0.45;
    }
  }

  syncThemeMaterials(document.documentElement.getAttribute('data-theme') || 'light');
  window.addEventListener('ys-theme-change', (e) => {
    syncThemeMaterials(e.detail.theme);
  });

  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;
  let isVisible = true;

  if (!isMobile) {
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.75;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.75;
    }, { passive: true });
  }

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;
  });
  observer.observe(container);

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const elapsed = clock.getElapsedTime();

    coreMesh.rotation.y = elapsed * 0.16;
    coreMesh.rotation.x = elapsed * 0.09;
    wireMesh.rotation.y = -elapsed * 0.11;
    wireMesh.rotation.z = elapsed * 0.07;
    ring1.rotation.z = elapsed * 0.14;
    ring2.rotation.z = -elapsed * 0.1;
    particles.rotation.y = elapsed * 0.03;

    const targetX = isMobile ? 0 : 2.2 - scrollProgress * 4.0;
    const targetY = isMobile ? 0.6 - scrollProgress * 1.1 : -scrollProgress * 0.85;
    const targetScale = Math.max(0.62, 1 - scrollProgress * 0.38);

    group.position.x += (targetX + mouseX - group.position.x) * 0.05;
    group.position.y += (targetY - mouseY - group.position.y) * 0.05;
    group.scale.setScalar(group.scale.x + (targetScale - group.scale.x) * 0.05);

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener('resize', () => {
    const mobileNow = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = mobileNow ? 8.8 : 7.2;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
