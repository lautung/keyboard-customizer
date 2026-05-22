import * as THREE from 'three';

export function setupLights(scene: THREE.Scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const dir = new THREE.DirectionalLight(0xffffff, 0.8);
  dir.position.set(5, 10, 7);
  dir.castShadow = true;
  scene.add(dir);

  const dir2 = new THREE.DirectionalLight(0xffffff, 0.3);
  dir2.position.set(-3, 5, -5);
  scene.add(dir2);

  const rim = new THREE.DirectionalLight(0x88aaff, 0.2);
  rim.position.set(0, -2, -8);
  scene.add(rim);
}
