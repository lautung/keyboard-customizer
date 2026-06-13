import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { KeyboardConfig } from "./config";
import { getColorValue, getTheme } from "./config";

type MeshPart = THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

type KeyboardParts = {
  caseParts: MeshPart[];
  keycapParts: MeshPart[];
  lightStrips: THREE.Mesh[];
};

export type KeyboardSceneController = {
  update: (config: KeyboardConfig) => void;
  dispose: () => void;
};

const MODEL_URL = "/glbs/pc_keyboard.glb";

const lightPalette: Record<KeyboardConfig["lightMode"], string> = {
  常亮: "#2f6df6",
  呼吸: "#38d7ff",
  波浪: "#7c3aed",
  涟漪: "#22c55e",
  打字响应: "#ff58a6",
};

function cloneMeshMaterial(mesh: MeshPart) {
  if (Array.isArray(mesh.material)) {
    mesh.material = mesh.material.map((material) => material.clone());
    return;
  }
  mesh.material = mesh.material.clone();
}

function setMeshColor(mesh: THREE.Mesh, color: string, roughness = 0.62, metalness = 0.14) {
  const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  materials.forEach((material) => {
    if (material instanceof THREE.MeshStandardMaterial) {
      material.color.set(color);
      material.roughness = roughness;
      material.metalness = metalness;
      material.needsUpdate = true;
    }
  });
}

function classifyParts(root: THREE.Object3D): KeyboardParts {
  const parts: KeyboardParts = {
    caseParts: [],
    keycapParts: [],
    lightStrips: [],
  };

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) {
      return;
    }

    const mesh = object as MeshPart;
    cloneMeshMaterial(mesh);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const name = mesh.name.toLowerCase();
    if (/(keycap|key_cap|key-|key_|button|cap)/.test(name)) {
      parts.keycapParts.push(mesh);
      return;
    }

    if (/(case|base|body|frame|shell|plate|housing|top|bottom)/.test(name)) {
      parts.caseParts.push(mesh);
      return;
    }

    parts.caseParts.push(mesh);
  });

  return parts;
}

function addLightStrips(scene: THREE.Scene, width: number, depth: number, y: number) {
  const strips: THREE.Mesh[] = [];
  const material = new THREE.MeshStandardMaterial({
    color: "#2f6df6",
    emissive: "#2f6df6",
    emissiveIntensity: 1.4,
    roughness: 0.22,
    metalness: 0.08,
  });

  const horizontal = new THREE.BoxGeometry(width, 0.035, 0.08);
  const vertical = new THREE.BoxGeometry(depth, 0.035, 0.08);
  const positions = [
    { x: 0, y, z: depth / 2, geometry: horizontal, rotate: false },
    { x: 0, y, z: -depth / 2, geometry: horizontal, rotate: false },
    { x: -width / 2, y, z: 0, geometry: vertical, rotate: true },
    { x: width / 2, y, z: 0, geometry: vertical, rotate: true },
  ] as const;

  positions.forEach((item) => {
    const strip = new THREE.Mesh(item.geometry, material.clone());
    strip.position.set(item.x, item.y, item.z);
    if (item.rotate) {
      strip.rotation.y = Math.PI / 2;
    }
    scene.add(strip);
    strips.push(strip);
  });

  return strips;
}

function updateMaterials(parts: KeyboardParts, config: KeyboardConfig, elapsed = 0) {
  const theme = getTheme(config.theme);
  const caseColor = getColorValue(config.color);
  const lightColor = new THREE.Color(lightPalette[config.lightMode]);
  const brightness = config.brightness / 100;
  const speed = THREE.MathUtils.lerp(0.45, 2.4, config.speed / 100);

  parts.caseParts.forEach((mesh) => setMeshColor(mesh, caseColor, 0.54, 0.2));
  parts.keycapParts.forEach((mesh, index) => {
    setMeshColor(mesh, theme.keys[index % theme.keys.length], 0.72, 0.04);
  });

  parts.lightStrips.forEach((strip, index) => {
    const material = strip.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) {
      return;
    }

    let intensity = brightness * 1.7;
    if (config.lightMode === "呼吸") {
      intensity *= 0.45 + Math.sin(elapsed * speed) * 0.35 + 0.35;
    }
    if (config.lightMode === "波浪") {
      intensity *= 0.55 + Math.sin(elapsed * speed + index * 1.15) * 0.28 + 0.28;
    }
    if (config.lightMode === "涟漪") {
      intensity *= 0.5 + Math.abs(Math.sin(elapsed * speed - index * 0.85)) * 0.55;
    }
    if (config.lightMode === "打字响应") {
      intensity *= 0.65 + (Math.sin(elapsed * speed * 3 + index * 2.3) > 0.62 ? 0.75 : 0.05);
    }

    material.color.copy(lightColor);
    material.emissive.copy(lightColor);
    material.emissiveIntensity = intensity;
    material.needsUpdate = true;
  });
}

export function createKeyboardScene(
  container: HTMLDivElement,
  getConfig: () => KeyboardConfig,
): KeyboardSceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f8fbff");

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(3.7, 2.15, 4.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 7.4;
  controls.target.set(0, 0.08, 0);

  const ambient = new THREE.HemisphereLight("#ffffff", "#b6c7e8", 2.1);
  scene.add(ambient);

  const key = new THREE.DirectionalLight("#ffffff", 2.8);
  key.position.set(3, 5, 4);
  key.castShadow = true;
  scene.add(key);

  const fill = new THREE.DirectionalLight("#8db7ff", 1.2);
  fill.position.set(-3, 2, -2);
  scene.add(fill);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 5),
    new THREE.ShadowMaterial({ opacity: 0.12 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.32;
  floor.receiveShadow = true;
  scene.add(floor);

  const parts: KeyboardParts = {
    caseParts: [],
    keycapParts: [],
    lightStrips: [],
  };

  let loadedRoot: THREE.Object3D | null = null;
  let disposed = false;
  let frameId = 0;

  const resize = () => {
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 300);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    (gltf) => {
      if (disposed) {
        return;
      }

      const loading = container.querySelector(".canvas-loading");
      loading?.remove();

      loadedRoot = gltf.scene;
      loadedRoot.rotation.x = -0.06;
      loadedRoot.rotation.y = -0.62;

      const rawBox = new THREE.Box3().setFromObject(loadedRoot);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const maxAxis = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.01);
      loadedRoot.scale.setScalar(THREE.MathUtils.clamp(4.1 / maxAxis, 0.12, 14));

      const box = new THREE.Box3().setFromObject(loadedRoot);
      const center = box.getCenter(new THREE.Vector3());
      loadedRoot.position.sub(center);
      scene.add(loadedRoot);

      const classified = classifyParts(loadedRoot);
      parts.caseParts = classified.caseParts;
      parts.keycapParts = classified.keycapParts;

      const finalBox = new THREE.Box3().setFromObject(loadedRoot);
      const finalSize = finalBox.getSize(new THREE.Vector3());
      parts.lightStrips.forEach((strip) => scene.remove(strip));
      parts.lightStrips = addLightStrips(
        scene,
        Math.max(finalSize.x * 1.06, 2.2),
        Math.max(finalSize.z * 1.16, 1.1),
        finalBox.min.y - 0.035,
      );
      updateMaterials(parts, getConfig());
    },
    undefined,
    () => {
      const loading = container.querySelector(".canvas-loading");
      if (loading) {
        loading.textContent = "3D 模型加载失败，请检查 glbs 资源。";
      }
    },
  );

  const render = () => {
    if (disposed) {
      return;
    }

    const elapsed = performance.now() / 1000;
    updateMaterials(parts, getConfig(), elapsed);
    if (loadedRoot) {
      loadedRoot.rotation.y += 0.0018;
    }
    controls.update();
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(render);
  };

  resize();
  render();
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  return {
    update(config) {
      updateMaterials(parts, config);
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.domElement.remove();
    },
  };
}
