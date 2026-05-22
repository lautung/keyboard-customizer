import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface KeyboardParts {
  model: THREE.Group;
  case: THREE.Mesh | null;
  keys: THREE.Mesh[];
  darkKeys: THREE.Mesh[];
  accentKeys: THREE.Mesh[];
  lightStrip: THREE.Mesh;
  glowLight: THREE.PointLight;
  group: THREE.Group;
}

// New model uses Keycap_* naming. Accent = ESC, dark = modifiers.
const ACCENT_KEY_NAMES = new Set(['ESC']);
const DARK_KEY_NAMES = new Set([
  'ShiftL', 'ShiftR', 'CtrlL', 'CtrlR', 'AltL', 'AltR',
  'Tab', 'Caps', 'Enter', 'Bksp', 'Space', 'Win', 'Fn',
  'Del', 'PgUp', 'PgDn', 'Home', 'Backslash',
  'BracketL', 'BracketR',
  'Up', 'Down', 'Left', 'Right',
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
]);

function extractKeyName(name: string): string {
  // New format: Keycap_ESC_000 (node) or Keycap_ESC_000_geom (mesh) -> ESC
  // Old format: Keycap_ESC -> ESC
  let key = name.replace('Keycap_', '');
  key = key.replace(/_\d{3}(_geom)?$/, '');
  return key;
}

function classifyKeyName(name: string): 'light' | 'dark' | 'accent' {
  const key = extractKeyName(name);
  if (ACCENT_KEY_NAMES.has(key)) return 'accent';
  if (DARK_KEY_NAMES.has(key)) return 'dark';
  return 'light';
}

export function loadKeyboard(): Promise<KeyboardParts> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      '/models/keyboard.glb',
      (gltf) => {
        const model = gltf.scene;
        const group = new THREE.Group();
        group.rotation.x = -0.55;
        group.rotation.z = -0.12;

        // Center and scale the model (Blender uses meters)
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 5.0 / maxDim;
        model.scale.setScalar(scale);
        model.updateMatrixWorld(true);

        // Re-center after scaling
        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
        model.position.sub(scaledCenter);
        group.add(model);

        // Classify objects by name
        let caseMesh: THREE.Mesh | null = null;
        const keys: THREE.Mesh[] = [];
        const darkKeys: THREE.Mesh[] = [];
        const accentKeys: THREE.Mesh[] = [];

        let meshCount = 0;
        model.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          meshCount++;
          const name = child.name;
          child.castShadow = true;
          child.receiveShadow = true;

          // New model: Keyboard_Case_Wedge_Ivory_geom, old model: Keyboard_Case, Case_Body
          if (name.startsWith('Keyboard_Case') || name === 'Case_Body' || name === 'Keyboard_Plate') {
            if (!caseMesh || name.includes('Case')) caseMesh = child;
          } else if (name.startsWith('Keycap_')) {
            const type = classifyKeyName(name);
            if (type === 'accent') accentKeys.push(child);
            else if (type === 'dark') darkKeys.push(child);
            else keys.push(child);
          } else if (name.startsWith('Key_')) {
            // Fallback for old model naming
            const keyName = name.replace('Key_', '');
            if (ACCENT_KEY_NAMES.has(keyName) || keyName === 'Esc') accentKeys.push(child);
            else if (DARK_KEY_NAMES.has(keyName)) darkKeys.push(child);
            else keys.push(child);
          }
        });
        console.log(`[GLB] Loaded ${meshCount} meshes, keys: ${keys.length}, dark: ${darkKeys.length}, accent: ${accentKeys.length}, case: ${!!caseMesh}`);

        // Light strip
        const stripW = scaledBox.max.x - scaledBox.min.x - 0.3;
        const stripD = 0.1;
        const stripGeo = new THREE.BoxGeometry(stripW, 0.02, stripD);
        const stripMat = new THREE.MeshStandardMaterial({
          color: 0x3b82f6,
          emissive: 0x3b82f6,
          emissiveIntensity: 3,
          metalness: 0,
          roughness: 0.2,
        });
        const lightStrip = new THREE.Mesh(stripGeo, stripMat);
        const frontZ = scaledBox.max.z;
        lightStrip.position.set(0, scaledBox.min.y + 0.01, frontZ - 0.05);
        group.add(lightStrip);

        // Back light strip
        const stripBack = lightStrip.clone();
        stripBack.position.z = scaledBox.min.z + 0.05;
        group.add(stripBack);

        // Glow light
        const glowLight = new THREE.PointLight(0x3b82f6, 2, 8);
        glowLight.position.set(0, scaledBox.min.y - 0.3, 0);
        group.add(glowLight);

        resolve({ model, case: caseMesh, keys, darkKeys, accentKeys, lightStrip, glowLight, group });
      },
      undefined,
      (err) => reject(err)
    );
  });
}

export function updateKeyboardColors(
  parts: KeyboardParts,
  caseColor: string,
  keyColor: string,
  darkKeyColor: string,
  accentColor: string
) {
  if (parts.case) {
    const mat = parts.case.material as THREE.MeshStandardMaterial;
    if (mat.color) mat.color.set(caseColor);
  }
  for (const k of parts.keys) {
    const mat = k.material as THREE.MeshStandardMaterial;
    if (mat.color) mat.color.set(keyColor);
  }
  for (const k of parts.darkKeys) {
    const mat = k.material as THREE.MeshStandardMaterial;
    if (mat.color) mat.color.set(darkKeyColor);
  }
  for (const k of parts.accentKeys) {
    const mat = k.material as THREE.MeshStandardMaterial;
    if (mat.color) mat.color.set(accentColor);
  }
}

export function updateLightStrip(
  parts: KeyboardParts,
  color: string,
  intensity: number
) {
  const mat = parts.lightStrip.material as THREE.MeshStandardMaterial;
  mat.color.set(color);
  mat.emissive.set(color);
  mat.emissiveIntensity = intensity;
  parts.glowLight.color.set(color);
  parts.glowLight.intensity = intensity;
}
