import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadKeyboard, updateKeyboardColors, updateLightStrip } from './scene/keyboard';
import type { KeyboardParts } from './scene/keyboard';
import { setupLights } from './scene/lights';
import { renderers, presets, hotspots } from './ui/screens';
import type { ScreenId, Screen, ColorName, ThemeName, SwitchType, LightMode } from './types';

// --- Screens ---
const screens: Screen[] = [
  { id: 'overview', title: '00 产品首页', sub: '产品介绍、快速开始、精选卖点' },
  { id: 'config', title: '01 键盘定制器', sub: '3D 预览、配置面板、部件说明' },
  { id: 'advanced', title: '02 高级定制', sub: '材质、键帽、布局、细节选项' },
  { id: 'presets', title: '03 方案库', sub: '筛选、搜索、方案卡片、快速应用' },
  { id: 'detail', title: '04 方案详情', sub: '方案预览、参数对比、应用确认' },
  { id: 'hotspots', title: '05 部件说明', sub: '键帽、轴体、灯效、结构说明' },
  { id: 'rgb', title: '06 灯效编辑', sub: '颜色、速度、方向、时间轴' },
  { id: 'switches', title: '07 轴体体验', sub: '轴体选择、打字测试、声音反馈' },
  { id: 'share', title: '08 分享导出', sub: '链接、二维码、海报、版本' },
  { id: 'mybuilds', title: '09 我的方案', sub: '收藏、历史、草稿、版本管理' },
  { id: 'states', title: '10 状态页面', sub: '加载、空态、错误、兼容提示' },
  { id: 'tech', title: '11 帮助与兼容', sub: '性能说明、设备兼容、使用建议' },
];

// --- State ---
const state = {
  screen: 'overview' as ScreenId,
  colorName: '深空黑' as ColorName,
  colorValue: '#0f172a',
  theme: '经典黑白' as ThemeName,
  switchType: '青轴' as SwitchType,
  lightMode: '常亮' as LightMode,
  selectedPreset: 1,
  pendingPreset: null as number | null,
  activeHotspot: 2,
  activeAdvanced: 'shell',
  rgbMode: '波浪',
  rgbSpeed: 62,
  rgbBrightness: 82,
  selectedSwitch: '青轴' as SwitchType,
  search: '',
  buildTab: '全部',
  favoriteCount: 8,
};

const themeColors: Record<string, [string, string, string]> = {
  '经典黑白': ['#f8fafc', '#1f2937', '#3b82f6'],
  '霓虹渐变': ['#7c3aed', '#111827', '#22d3ee'],
  '复古灰白': ['#fff7ed', '#d6c6ae', '#f59e0b'],
  '粉白渐变': ['#fff1f2', '#fbcfe8', '#f472b6'],
  '纯白极简': ['#fff', '#cbd5e1', '#94a3b8'],
  '黑绿对比': ['#84cc16', '#111827', '#22c55e'],
};

// --- 3D Scene Management ---
const sceneMap = new Map<string, { scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; controls: OrbitControls; parts: KeyboardParts }>();

async function create3DScene(container: HTMLElement) {
  const existing = sceneMap.get(container.id);
  if (existing) {
    existing.renderer.dispose();
    existing.controls.dispose();
    sceneMap.delete(container.id);
  }

  const width = container.clientWidth;
  const height = container.clientHeight || 420;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8fafc);

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.001, 100);
  camera.position.set(0.25, -0.35, 0.3);

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 2;
  controls.maxDistance = 15;

  setupLights(scene);

  // Show loading state
  container.style.position = 'relative';
  const loadingEl = document.createElement('div');
  loadingEl.textContent = '加载模型中...';
  loadingEl.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#94a3b8;font-size:14px;';
  container.appendChild(loadingEl);

  const parts = await loadKeyboard();
  loadingEl.remove();

  // If container was removed from DOM during async load, clean up and abort
  if (!document.getElementById(container.id)) {
    renderer.dispose();
    controls.dispose();
    return;
  }

  scene.add(parts.group);

  // Auto-frame the model
  const bbox = new THREE.Box3().setFromObject(parts.group);
  const bSize = bbox.getSize(new THREE.Vector3());
  const bCenter = bbox.getCenter(new THREE.Vector3());
  const maxDim = Math.max(bSize.x, bSize.y, bSize.z);
  const fov = camera.fov * (Math.PI / 180);
  let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
  cameraZ *= 1.5; // zoom out a bit
  camera.position.set(bCenter.x + cameraZ * 0.5, bCenter.y + cameraZ * 0.8, bCenter.z + cameraZ * 0.6);
  camera.lookAt(bCenter);
  controls.target.copy(bCenter);
  controls.update();

  applyColorsToParts(parts);
  sceneMap.set(container.id, { scene, camera, renderer, controls, parts });

  function animate() {
    if (!sceneMap.has(container.id)) return;
    requestAnimationFrame(animate);
    controls.update();
    animateLight(parts);
    renderer.render(scene, camera);
  }
  animate();
}

function animateLight(parts: KeyboardParts) {
  if (state.lightMode === '呼吸') {
    const t = Date.now() * 0.002;
    (parts.lightStrip.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + Math.sin(t) * 1.5;
    parts.glowLight.intensity = 0.5 + Math.sin(t) * 1.5;
  } else if (state.lightMode === '波浪') {
    const t = Date.now() * 0.003;
    const c = new THREE.Color(Math.sin(t) * 0.5 + 0.5, Math.sin(t + 2) * 0.5 + 0.5, Math.sin(t + 4) * 0.5 + 0.5);
    const mat = parts.lightStrip.material as THREE.MeshStandardMaterial;
    mat.color.copy(c);
    mat.emissive.copy(c);
    parts.glowLight.color.copy(c);
  }
}

function applyColorsToParts(parts: KeyboardParts) {
  const tc = themeColors[state.theme] || themeColors['经典黑白'];
  updateKeyboardColors(parts, state.colorValue, tc[0], tc[1], tc[2]);
  const modeColors: Record<string, string> = { '常亮': '#3b82f6', '呼吸': '#3b82f6', '波浪': '#8b5cf6' };
  updateLightStrip(parts, modeColors[state.lightMode] || '#3b82f6', 1.5);
}

function updateAllScenes() {
  for (const [, data] of sceneMap) {
    applyColorsToParts(data.parts);
  }
}

// --- Rendering ---
function render() {
  // Top nav links
  const navLinks = [
    { id: 'overview', label: '总览' }, { id: 'config', label: '定制器' },
    { id: 'presets', label: '方案库' }, { id: 'mybuilds', label: '我的方案' },
  ];
  document.getElementById('topLinks')!.innerHTML = navLinks.map(l =>
    `<button class="top-link ${state.screen === l.id ? 'active' : ''}" data-screen="${l.id}">${l.label}</button>`
  ).join('') + '<button class="top-link" data-action="toast" data-toast="帮助中心会提供定制说明和售后支持">帮助中心</button>';

  // Screen content
  document.getElementById('screen')!.innerHTML = renderers[state.screen](state);

  // Init 3D canvases after DOM update
  requestAnimationFrame(() => {
    const canvasIds = ['heroCanvas', 'configCanvas', 'advancedCanvas', 'detailCanvas', 'hotspotsCanvas', 'rgbCanvas', 'shareCanvas'];
    // Clean up canvases not in current screen
    for (const [id] of sceneMap) {
      if (!document.getElementById(id)) {
        const data = sceneMap.get(id)!;
        data.renderer.dispose();
        data.controls.dispose();
        sceneMap.delete(id);
      }
    }
    for (const id of canvasIds) {
      const el = document.getElementById(id);
      if (el && !sceneMap.has(id)) {
        create3DScene(el);
      }
    }
  });
}

// --- Toast & Modal ---
function showToast(msg: string) {
  const t = document.getElementById('toast')!;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout((window as any).__tt);
  (window as any).__tt = setTimeout(() => t.classList.remove('show'), 2000);
}

function openModal(index: number) {
  state.pendingPreset = index;
  const p = presets[index];
  document.getElementById('modalTitle')!.textContent = `应用「${p.name}」？`;
  document.getElementById('modalText')!.textContent = `应用后切换为：${p.colorName} / ${p.theme} / ${p.switchType} / ${p.lightMode}`;
  document.getElementById('modalMask')!.classList.add('show');
}

function closeModal() {
  document.getElementById('modalMask')!.classList.remove('show');
}

function applyPreset(index: number) {
  const p = presets[index];
  Object.assign(state, {
    selectedPreset: index, colorName: p.colorName, colorValue: p.caseColor,
    theme: p.theme, switchType: p.switchType, lightMode: p.lightMode, screen: 'config' as ScreenId,
  });
  updateAllScenes();
  render();
  showToast(`已应用「${p.name}」`);
}

function resetConfig() {
  Object.assign(state, {
    colorName: '深空黑', colorValue: '#0f172a', theme: '经典黑白',
    switchType: '青轴', lightMode: '常亮', rgbMode: '波浪', rgbSpeed: 62, rgbBrightness: 82, selectedSwitch: '青轴',
  });
}

// --- Events ---
document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement;
  const sb = el.closest('[data-screen]');
  if (sb) { state.screen = (sb as HTMLElement).dataset.screen as ScreenId; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }

  const act = el.closest('[data-action]');
  if (act) {
    const a = (act as HTMLElement).dataset.action;
    if (a === 'reset' || a === 'reset-config') { resetConfig(); updateAllScenes(); render(); showToast('配置已重置'); }
    if (a === 'clear-search') { state.search = ''; render(); showToast('已清空筛选'); }
    if (a === 'copy-link') { navigator.clipboard?.writeText((document.getElementById('shareLink') as HTMLInputElement)?.value || ''); showToast('分享链接已复制'); }
    if (a === 'toast') showToast((act as HTMLElement).dataset.toast || '提示');
    if (a === 'next-hotspot') { state.activeHotspot = state.activeHotspot >= 5 ? 1 : state.activeHotspot + 1; render(); }
    if (a === 'close-modal') closeModal();
    if (a === 'confirm-modal') { closeModal(); if (state.pendingPreset !== null) applyPreset(state.pendingPreset); }
    return;
  }

  const color = el.closest('[data-color]');
  if (color) { state.colorName = (color as HTMLElement).dataset.color as ColorName; state.colorValue = (color as HTMLElement).dataset.colorValue!; updateAllScenes(); render(); showToast(`外壳：${state.colorName}`); return; }

  const theme = el.closest('[data-theme]');
  if (theme) { state.theme = (theme as HTMLElement).dataset.theme as ThemeName; updateAllScenes(); render(); showToast(`主题：${state.theme}`); return; }

  const sw = el.closest('[data-switch]');
  if (sw) { state.switchType = (sw as HTMLElement).dataset.switch as SwitchType; render(); return; }

  const light = el.closest('[data-light]');
  if (light) { state.lightMode = (light as HTMLElement).dataset.light as LightMode; updateAllScenes(); render(); return; }

  const hp = el.closest('[data-hotspot]');
  if (hp) { state.activeHotspot = Number((hp as HTMLElement).dataset.hotspot); state.screen = 'hotspots'; render(); return; }

  const adv = el.closest('[data-advanced]');
  if (adv) { state.activeAdvanced = (adv as HTMLElement).dataset.advanced!; render(); return; }

  const rgb = el.closest('[data-rgb-mode]');
  if (rgb) { state.rgbMode = (rgb as HTMLElement).dataset.rgbMode!; state.lightMode = state.rgbMode as LightMode; updateAllScenes(); render(); return; }

  const st = el.closest('[data-switch-test]');
  if (st) { state.selectedSwitch = (st as HTMLElement).dataset.switchTest as SwitchType; state.switchType = state.selectedSwitch; render(); return; }

  const view = el.closest('[data-view-preset]');
  if (view) { state.selectedPreset = Number((view as HTMLElement).dataset.viewPreset); state.screen = 'detail'; render(); return; }

  const apply = el.closest('[data-apply-preset]');
  if (apply) { openModal(Number((apply as HTMLElement).dataset.applyPreset)); return; }

  const fav = el.closest('[data-favorite]');
  if (fav) { state.selectedPreset = Number((fav as HTMLElement).dataset.favorite); state.favoriteCount++; render(); showToast('已收藏'); return; }

  const bt = el.closest('[data-build-tab]');
  if (bt) { state.buildTab = (bt as HTMLElement).dataset.buildTab!; render(); return; }
});

document.addEventListener('input', (e) => {
  const target = e.target as HTMLInputElement;
  if (target.matches('[data-search]')) { state.search = target.value.trim(); render(); }
  if (target.matches('[data-range="rgbSpeed"]')) { state.rgbSpeed = Number(target.value); render(); }
  if (target.matches('[data-range="rgbBrightness"]')) { state.rgbBrightness = Number(target.value); updateAllScenes(); }
});

document.getElementById('modalMask')!.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).id === 'modalMask') closeModal();
});

window.addEventListener('resize', () => {
  for (const [id, data] of sceneMap) {
    const el = document.getElementById(id);
    if (el) {
      const w = el.clientWidth;
      const h = el.clientHeight;
      data.camera.aspect = w / h;
      data.camera.updateProjectionMatrix();
      data.renderer.setSize(w, h);
    }
  }
});

// --- Init ---
render();
