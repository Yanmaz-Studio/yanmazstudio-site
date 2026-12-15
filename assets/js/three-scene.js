import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container');

if (container) {
  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, isMobile ? 6.8 : 5.4);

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

  const dirLight = new THREE.DirectionalLight(0x005EFF, 1.5);
  dirLight.position.set(4, 6, 5);
  scene.add(dirLight);

  const modelPivot = new THREE.Group();
  modelPivot.position.set(isMobile ? 0 : 1.75, isMobile ? 0.55 : 0, 0);
  scene.add(modelPivot);

  const loader = new GLTFLoader();
  // Kendi .glb dosyanı assets/models/scene.glb olarak koyarsan onu yükler; yoksa harici şeffaf/cam PBR .glb çeker
  const localAsset = './assets/models/scene.glb';
  const externalAsset =
    'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/TransmissionTest/glTF-Binary/TransmissionTest.glb';

  function mountModel(gltf) {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = (isMobile ? 2.1 : 2.65) / maxDim;

    model.scale.setScalar(scale);
    model.position.sub(center.multiplyScalar(scale));
    modelPivot.add(model);
  }

  loader.load(
    localAsset,
    (gltf) => mountModel(gltf),
    undefined,
    () => {
      loader.load(externalAsset, (gltf) => mountModel(gltf));
    }
  );

  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  if (!isMobile) {
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.9;
    }, { passive: true });
  }

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  window.addEventListener('resize', () => {
    const mobileNow = window.innerWidth < 768;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.position.z = mobileNow ? 6.8 : 5.4;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    modelPivot.rotation.y = elapsed * 0.22 + mouseX * 0.6;
    modelPivot.rotation.x = Math.sin(elapsed * 0.3) * 0.15 + mouseY * 0.4;

    const targetX = isMobile ? 0 : 1.75 - scrollProgress * 3.4;
    const targetY = (isMobile ? 0.55 : 0) - scrollProgress * 0.9;

    modelPivot.position.x += (targetX - modelPivot.position.x) * 0.05;
    modelPivot.position.y += (targetY - modelPivot.position.y) * 0.05;

    renderer.render(scene, camera);
  }

  animate();
}
