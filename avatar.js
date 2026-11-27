
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

(() => {
  "use strict";

  const container = document.getElementById("avatar-canvas");
  console.log("STUDIO S AVATAR TEST", container);
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#eae5dc");

  const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 1.5, 6);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 1.5, 0);
  controls.minDistance = 3;
  controls.maxDistance = 9;
  controls.maxPolarAngle = Math.PI * 0.85;

  scene.add(new THREE.HemisphereLight("#ffffff", "#8c8174", 2));

  const keyLight = new THREE.DirectionalLight("#ffffff", 3);
  keyLight.position.set(3, 6, 5);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight("#e8d7c4", 1.5);
  fillLight.position.set(-4, 3, 2);
  scene.add(fillLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
      color: "#eae5dc",
      roughness: 0.9
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  const avatar = new THREE.Group();
  scene.add(avatar);

  const loader = new GLTFLoader();

  loader.load(
    "images/avatars/studio-s-avatar-v2.glb?v=3",
    (gltf) => {
      const model = gltf.scene;
      console.log("GELADENES MODELL:", model);
console.log("OBJEKTE:", model.children.map(obj => obj.name));
      console.log("GELADENE DATEI: studio-s-avatar-v2.glb");

model.traverse((object) => {
  console.log(
    "Objekt:",
    object.name,
    "| Typ:",
    object.type,
    "| Sichtbar:",
    object.visible
  );
});

      model.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;

      avatar.add(model);

      model.traverse((object) => {
        if (!object.isMesh) return;

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        console.log("Avatar-Mesh:", object.name);
        console.log("Materialanzahl:", materials.length);
        console.log(
          "Materialnamen:",
          materials.map((material) => material?.name)
        );
        console.log("Geometrie-Gruppen:", object.geometry.groups);
      });

      camera.position.set(0, size.y * 0.55, size.y * 2.2);
      controls.target.set(0, size.y * 0.5, 0);
      controls.update();

      console.log("STUDIO S Avatar erfolgreich geladen.");
    },
    undefined,
    (error) => {
      console.error("Fehler beim Laden des Avatars:", error);
    }
  );

  const resetButton = document.getElementById("avatar-reset");

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      camera.position.set(0, 1.5, 6);
      controls.target.set(0, 1.5, 0);
      controls.update();
    });
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  new ResizeObserver(resize).observe(container);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();
