import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { t } from "./i18n.js";

function initThreeScene() {
  const container = document.getElementById("three-container");
  if (!container) return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.3, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  // Stüdyo ortam aydınlatması (PBR .glb materyallerinin gerçekçi parlaması için)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 1.8;
  controls.maxDistance = 6;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.4;

  const loader = new GLTFLoader();
  const localAssetPath = "./assets/models/scene.glb";
  const remoteFallbackAsset =
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DamagedHelmet/glTF-Binary/DamagedHelmet.glb";

  let loadedModel = null;

  function placeModel(gltf) {
    loadedModel = gltf.scene;

    // Modeli otomatik ortala ve sahneye sığdır
    const box = new THREE.Box3().setFromObject(loadedModel);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 1.85 / maxDim;

    loadedModel.scale.setScalar(scale);
    loadedModel.position.sub(center.multiplyScalar(scale));
    scene.add(loadedModel);
  }

  // Önce yerel assets/models/scene.glb dosyasını dener, yoksa harici .glb asset yükler
  loader.load(
    localAssetPath,
    (gltf) => placeModel(gltf),
    undefined,
    () => {
      loader.load(remoteFallbackAsset, (gltf) => placeModel(gltf));
    }
  );

  window.addEventListener("resize", () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  if (!form || !statusEl || !submitBtn) return;

  let lastSubmitTime = 0;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    if (formData.get("_honey")) return;

    const now = Date.now();
    if (now - lastSubmitTime < 15000) {
      statusEl.textContent = t("form_cooldown");
      return;
    }

    submitBtn.disabled = true;
    statusEl.textContent = t("form_sending");

    try {
      const response = await fetch("https://formsubmit.co/ajax/iletisim@yanmazstudio.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          message: formData.get("message"),
          _subject: "Yanmaz Studio Website Contact"
        })
      });

      if (!response.ok) throw new Error("Form request failed");

      lastSubmitTime = Date.now();
      statusEl.textContent = t("form_success");
      form.reset();
    } catch {
      statusEl.textContent = t("form_error");
      const subject = encodeURIComponent("Yanmaz Studio Contact");
      const body = encodeURIComponent(
        `Name: ${formData.get("name")}\nEmail: ${formData.get("email")}\n\n${formData.get("message")}`
      );
      window.location.href = `mailto:iletisim@yanmazstudio.com?subject=${subject}&body=${body}`;
    } finally {
      submitBtn.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initThreeScene();
  initContactForm();
});
