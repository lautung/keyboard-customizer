import { pageTitle, summaryGrid, infoCard } from './components';
import type { ScreenId, ColorName, ThemeName, SwitchType, LightMode, Preset } from '../types';

interface ScreenState {
  screen: ScreenId;
  colorName: ColorName;
  theme: ThemeName;
  switchType: SwitchType;
  lightMode: LightMode;
  selectedPreset: number;
  activeHotspot: number;
  activeAdvanced: string;
  rgbMode: string;
  rgbSpeed: number;
  rgbBrightness: number;
  selectedSwitch: SwitchType;
  search: string;
  buildTab: string;
  favoriteCount: number;
}

const colorOptions: [ColorName, string][] = [
  ['深空黑', '#0f172a'], ['银灰', '#6b7280'], ['月岩白', '#f8fafc'],
  ['深蓝', '#1e3a8a'], ['森林绿', '#166534'], ['樱花粉', '#fb7185'],
];

const themeOptions: ThemeName[] = ['经典黑白', '霓虹渐变', '复古灰白', '粉白渐变', '纯白极简', '黑绿对比'];
const switchOptions: SwitchType[] = ['青轴', '红轴', '茶轴'];
const lightOptions: LightMode[] = ['常亮', '呼吸', '波浪'];

export const presets: Preset[] = [
  { name: '经典黑白', tags: ['经典', '热销'], tagClasses: ['', 'green'], caseColor: '#0f172a', keyColor: '#f8fafc', darkKeyColor: '#1f2937', accentColor: '#3b82f6', colorName: '深空黑', theme: '经典黑白', switchType: '青轴', lightMode: '常亮', desc: '黑白对比清晰，适合办公、学习和日常桌搭。' },
  { name: '霓虹都市', tags: ['霓虹', '新品'], tagClasses: ['', ''], caseColor: '#020617', keyColor: '#7c3aed', darkKeyColor: '#111827', accentColor: '#22d3ee', colorName: '深空黑', theme: '霓虹渐变', switchType: '红轴', lightMode: '波浪', desc: '高饱和 RGB 灯效，适合游戏桌搭和夜间氛围。' },
  { name: '复古未来', tags: ['复古', '热销'], tagClasses: ['amber', 'green'], caseColor: '#e7dcc6', keyColor: '#fff7ed', darkKeyColor: '#d6c6ae', accentColor: '#f59e0b', colorName: '月岩白', theme: '复古灰白', switchType: '茶轴', lightMode: '常亮', desc: '温和复古配色，适合办公室和低饱和桌面。' },
  { name: '樱花物语', tags: ['粉色', '新品'], tagClasses: ['pink', ''], caseColor: '#f9a8d4', keyColor: '#fff1f2', darkKeyColor: '#fbcfe8', accentColor: '#f472b6', colorName: '樱花粉', theme: '粉白渐变', switchType: '茶轴', lightMode: '呼吸', desc: '柔和粉白配色，适合安静空间和清新桌搭。' },
  { name: '极客绿洲', tags: ['自然', '热销'], tagClasses: ['', 'green'], caseColor: '#0f172a', keyColor: '#84cc16', darkKeyColor: '#111827', accentColor: '#22c55e', colorName: '深空黑', theme: '黑绿对比', switchType: '青轴', lightMode: '波浪', desc: '黑绿对比鲜明，适合程序员桌面和科技风空间。' },
  { name: '极简之境', tags: ['极简', '白色'], tagClasses: ['', 'green'], caseColor: '#f8fafc', keyColor: '#fff', darkKeyColor: '#cbd5e1', accentColor: '#94a3b8', colorName: '月岩白', theme: '纯白极简', switchType: '红轴', lightMode: '常亮', desc: '纯白低噪视觉，适合极简桌面和浅色空间。' },
];

export const hotspots: Record<number, { title: string; tag: string; icon: string; text: string; detail: string[] }> = {
  1: { title: '外壳材质', tag: '质感选择', icon: '◇', text: '外壳决定键盘整体质感和重量。可切换铝合金、ABS、透明亚克力等材质。', detail: ['铝合金：更重、更稳、质感强', 'ABS：轻便、价格友好', '亚克力：透光效果更明显'] },
  2: { title: '键帽主题', tag: '外观风格', icon: '⌨', text: '键帽决定视觉风格与触感，可替换不同配色、图案和高度。', detail: ['PBT：耐磨、不易打油', 'ABS：颜色表现更亮', '高度：OEM / Cherry / XDA'] },
  3: { title: 'RGB 灯效', tag: '氛围灯光', icon: '☼', text: '灯效让桌面更有氛围，支持常亮、呼吸、波浪和打字响应。', detail: ['亮度可调', '速度可调', '支持多色渐变'] },
  4: { title: '轴体结构', tag: '手感声音', icon: '▣', text: '轴体影响敲击声音、触发压力和行程，是选择键盘时最关键的体验点。', detail: ['青轴：段落清脆', '红轴：线性顺滑', '茶轴：轻段落'] },
  5: { title: '连接方式', tag: '设备兼容', icon: '▤', text: '支持有线、蓝牙和 2.4G 连接，适配多设备切换场景。', detail: ['Type-C 有线', '蓝牙多设备', '2.4G 低延迟'] },
};

function presetCard(p: Preset, i: number, state: ScreenState): string {
  return `<article class="preset-card">
    <button class="favorite ${i === state.selectedPreset ? 'active' : ''}" data-favorite="${i}">★</button>
    <div class="thumb"><div class="mini-kb" style="--case:${p.caseColor};--key:${p.keyColor}"></div></div>
    <div class="preset-body"><h4>${p.name}</h4>
      <div class="chip-row">${p.tags.map((t, idx) => `<span class="tag ${p.tagClasses[idx]}">${t}</span>`).join('')}</div>
      <div class="specs"><div><span>外壳</span><strong>${p.colorName}</strong></div><div><span>主题</span><strong>${p.theme}</strong></div><div><span>轴体</span><strong>${p.switchType}</strong></div><div><span>灯效</span><strong>${p.lightMode}</strong></div></div>
      <div class="preset-actions"><button class="mini-btn" data-view-preset="${i}">查看方案</button><button class="mini-btn primary" data-apply-preset="${i}">应用配置</button></div>
    </div></article>`;
}

export const renderers: Record<ScreenId, (s: ScreenState) => string> = {
  overview(s) {
    return `${pageTitle('在线定制你的机械键盘', '在购买或保存方案前，先用 3D 视图确认外观、手感方向和灯效搭配。', '<span class="pill">立即开始</span>')}
    <section class="hero">
      <div><span class="pill">Keyboard Design Studio</span><h2>先看见，再决定你的键盘长什么样</h2>
        <p>选择外壳颜色、键帽主题、轴体手感和 RGB 灯效，实时预览完整搭配。满意后可以保存方案、分享给朋友，或作为下单前的配置确认。</p>
        <div class="chip-row"><button class="btn primary" data-screen="config">开始定制</button><button class="btn" data-screen="presets">浏览热门方案</button><button class="btn" data-screen="switches">测试轴体手感</button></div>
      </div>
      <div class="card pad"><div class="canvas" id="heroCanvas"></div>${summaryGrid([['当前方案', s.theme], ['适合场景', '办公 / 游戏'], ['保存方式', '云端方案'], ['分享', '链接 / 海报']])}</div>
    </section>
    <div class="grid4" style="margin-top:18px">${infoCard('1', '实时预览', '颜色、键帽、轴体和灯效会同步到 3D 视图。')}${infoCard('2', '快速套用', '从精选方案库中一键应用热门搭配。')}${infoCard('3', '保存对比', '保存多个草稿，随时对比不同配色。')}${infoCard('4', '分享确认', '生成链接或海报，方便确认配置。')}</div>`;
  },

  config(s) {
    return `${pageTitle('3D 机械键盘定制器', '一边查看 3D 预览，一边实时切换外壳、键帽、轴体与灯效。', '<span class="label">实时定制</span>')}
    <div class="config-layout">
      <div>
        <section class="card pad">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h3 class="card-title" style="margin:0">3D 预览区</h3>
            <div class="chip-row"><span class="chip">🖱 拖拽旋转</span><span class="chip">滚轮缩放</span></div>
          </div>
          <div class="canvas" id="configCanvas"></div>
        </section>
        <div class="info-row">${infoCard('1', '外壳材质', '选择外壳颜色和材质。')}${infoCard('2', '键帽主题', '选择不同配色和材质。')}${infoCard('3', 'RGB 灯效', '灯效用于氛围和个性化展示。')}</div>
      </div>
      <aside class="card pad config-panel">
        <h3 class="card-title">配置面板</h3>
        <div class="config-section"><h4><span class="dot">1</span>外壳颜色</h4>
          <div class="swatches">${colorOptions.map(([n, c]) => `<button class="swatch ${s.colorName === n ? 'active' : ''}" style="--c:${c}" data-color="${n}" data-color-value="${c}" title="${n}"></button>`).join('')}</div>
        </div>
        <div class="config-section"><h4><span class="dot">2</span>键帽主题</h4>
          <div class="option-grid">${themeOptions.map(t => `<button class="option ${s.theme === t ? 'active' : ''}" data-theme="${t}">${t}</button>`).join('')}</div>
        </div>
        <div class="config-section"><h4><span class="dot">3</span>轴体类型</h4>
          <div class="option-grid">${switchOptions.map(t => `<button class="option ${s.switchType === t ? 'active' : ''}" data-switch="${t}">${t}</button>`).join('')}</div>
        </div>
        <div class="config-section"><h4><span class="dot">4</span>灯效模式</h4>
          <div class="option-grid">${lightOptions.map(t => `<button class="option ${s.lightMode === t ? 'active' : ''}" data-light="${t}">${t}</button>`).join('')}</div>
        </div>
        <div class="config-section"><h4><span class="dot">5</span>当前配置</h4>
          <div class="summary"><div><span>外壳颜色</span><strong>${s.colorName}</strong></div><div><span>键帽主题</span><strong>${s.theme}</strong></div><div><span>轴体类型</span><strong>${s.switchType}</strong></div><div><span>灯效模式</span><strong>${s.lightMode}</strong></div></div>
        </div>
        <div class="grid2"><button class="btn" data-action="reset-config">↻ 重置</button><button class="btn primary" data-screen="share">🔗 分享</button></div>
      </aside>
    </div>`;
  },

  advanced(s) {
    const tabs: [string, string][] = [['shell', '◇ 外壳材质'], ['keycaps', '⌨ 键帽细节'], ['layout', '▦ 布局尺寸'], ['badge', '✦ 铭牌装饰'], ['angle', '▣ 倾角脚垫']];
    return `${pageTitle('高级定制', '进一步调整材质、键帽高度、布局尺寸、铭牌和倾角。', '<span class="label">细节选项</span>')}
    <div class="advanced-layout">
      <aside class="tab-side">${tabs.map(([id, t]) => `<button class="tab-item ${s.activeAdvanced === id ? 'active' : ''}" data-advanced="${id}">${t}</button>`).join('')}
        <div class="note-panel"><h4>为什么需要高级定制？</h4><ul><li>让键盘更贴合桌搭风格。</li><li>让手感、重量和高度更符合习惯。</li><li>保存后可作为定制下单依据。</li></ul></div>
      </aside>
      <section class="grid2">
        <div class="card pad"><h3 class="card-title">材质预览</h3><div class="canvas" id="advancedCanvas"></div>${summaryGrid([['材质', '阳极氧化铝'], ['表面', '磨砂'], ['重量', '约 980g'], ['质感', '高级']])}</div>
        <div class="card pad"><h3 class="card-title">${tabs.find(t => t[0] === s.activeAdvanced)?.[1] ?? ''}设置</h3>
          <div class="control-list">
            <div class="control-row"><div><strong>材质类型</strong><span class="sub">铝合金 / ABS / 透明亚克力</span></div><span class="chip active">铝合金</span></div>
            <div class="control-row"><div><strong>表面处理</strong><span class="sub">磨砂、镜面、喷砂、电泳</span></div><span class="chip">磨砂</span></div>
            <div class="control-row"><div><strong>金属光泽</strong><span class="sub">调整表面反光强度</span></div><div class="slider" style="--w:64%"><span></span></div></div>
            <div class="control-row"><div><strong>底壳倾角</strong><span class="sub">3° / 5° / 7°</span></div><span class="chip active">5°</span></div>
          </div>
        </div>
      </section>
    </div>`;
  },

  presets(s) {
    const list = presets.filter(p => !s.search || p.name.includes(s.search) || p.theme.includes(s.search));
    return `${pageTitle('精选方案库', '从常见桌搭场景出发，快速选择一套适合自己的键盘方案。', `<div class="search-box"><input data-search value="${s.search}" placeholder="搜索方案、颜色、轴体..." /></div>`)}
    <div class="preset-layout">
      <aside class="card pad filters">
        <div style="display:flex;justify-content:space-between;align-items:center;font-weight:950">筛选条件 <button class="btn ghost" data-action="clear-search">重置</button></div>
        <div class="filter-group"><h4>颜色</h4><div class="swatches">${colorOptions.map(([n, c]) => `<span class="swatch" style="--c:${c}" title="${n}"></span>`).join('')}</div></div>
        <div class="filter-group"><h4>主题</h4><div class="chip-row"><span class="chip active">全部</span><span class="chip">办公</span><span class="chip">游戏</span><span class="chip">复古</span><span class="chip">极简</span></div></div>
        <div class="filter-group"><h4>轴体</h4><div class="switch-list">${['全部轴体', '青轴', '红轴', '茶轴'].map((t, i) => `<div class="switch-row"><span class="switch-color" style="--c:${['#38bdf8', '#0ea5e9', '#ef4444', '#92400e'][i]}"></span>${t}</div>`).join('')}</div></div>
      </aside>
      <section>
        <div class="search-row"><div class="chip-row"><span class="chip active">全部</span><span class="chip">热门</span><span class="chip">新品</span></div><span class="sub">共 ${list.length} 个方案</span></div>
        <div class="preset-grid">${list.map(p => presetCard(p, presets.indexOf(p), s)).join('') || '<div class="state-card" style="grid-column:1/-1"><div class="state-icon">🔍</div><h3>没有找到方案</h3><button class="btn primary" data-action="clear-search">清空筛选</button></div>'}</div>
      </section>
    </div>`;
  },

  detail(s) {
    const p = presets[s.selectedPreset] || presets[0];
    return `${pageTitle(`${p.name} · 方案详情`, '查看这套方案的完整搭配。', '<div class="chip-row"><button class="btn">☆ 收藏</button><button class="btn primary" data-apply-preset="' + s.selectedPreset + '">应用配置</button></div>')}
    <div class="detail-layout">
      <section class="card pad"><h3 class="card-title">方案预览</h3><div class="canvas" id="detailCanvas"></div>
        <div class="chip-row" style="margin-top:14px">${p.tags.map((t, i) => `<span class="tag ${p.tagClasses[i]}">${t}</span>`).join('')}</div>
        <p class="sub" style="margin-top:14px">${p.desc}</p>
      </section>
      <section class="card pad"><h3 class="card-title">应用前对比</h3>
        <table class="compare-table"><tr><th>配置项</th><th>当前配置</th><th>应用后</th></tr>
          <tr><td>外壳颜色</td><td>${s.colorName}</td><td><strong style="color:var(--blue)">${p.colorName}</strong></td></tr>
          <tr><td>键帽主题</td><td>${s.theme}</td><td><strong style="color:var(--blue)">${p.theme}</strong></td></tr>
          <tr><td>轴体类型</td><td>${s.switchType}</td><td><strong style="color:var(--blue)">${p.switchType}</strong></td></tr>
          <tr><td>灯效模式</td><td>${s.lightMode}</td><td><strong style="color:var(--blue)">${p.lightMode}</strong></td></tr>
        </table>
        <div class="note-panel" style="margin-top:14px"><h4>应用前确认</h4><ul><li>应用后会覆盖当前配置。</li><li>可以先保存当前方案为草稿。</li></ul></div>
      </section>
    </div>`;
  },

  hotspots(s) {
    const h = hotspots[s.activeHotspot];
    return `${pageTitle('键盘部件说明', '点击数字热点，了解每个部件如何影响外观和手感。', '<span class="label">部件导览</span>')}
    <div class="hotspot-layout">
      <section><div class="card pad"><div class="canvas" id="hotspotsCanvas"></div>
        <div class="viewer-foot"><span>点击蓝色数字热点查看说明</span><strong>🖱 ⟳ ⌕</strong></div>
      </div></section>
      <aside class="card detail-card">
        <div class="detail-head"><strong>当前部件</strong><span class="pager">${s.activeHotspot} / 5</span></div>
        <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
          <div class="state-icon" style="width:48px;height:48px;margin:0">${h.icon}</div>
          <div><h3 style="margin:0">${h.title}</h3><span class="tag">${h.tag}</span></div>
        </div>
        <p class="sub">${h.text}</p>
        <div class="rule"><strong>选择建议</strong><br>${h.detail.map(x => '• ' + x).join('<br>')}</div>
        <button class="btn primary block" data-action="next-hotspot">查看下一个部件 →</button>
        <button class="btn block" style="margin-top:10px" data-screen="config">返回定制器</button>
      </aside>
    </div>
    <div class="grid5" style="margin-top:18px">${Object.entries(hotspots).map(([n, x]) => `<button class="info-card" data-hotspot="${n}"><div class="info-title"><span class="dot">${n}</span>${x.title}</div><p>${x.text}</p></button>`).join('')}</div>`;
  },

  rgb(s) {
    return `${pageTitle('RGB 灯效编辑器', '调整灯效模式、颜色渐变、速度和亮度。', '<span class="label">灯效配置</span>')}
    <div class="grid2">
      <section class="card pad"><h3 class="card-title">实时灯效预览</h3><div class="canvas" id="rgbCanvas"></div>
        ${summaryGrid([['模式', s.rgbMode], ['速度', (s.rgbSpeed / 50).toFixed(2) + 'x'], ['方向', '从左到右'], ['亮度', s.rgbBrightness + '%']])}
      </section>
      <section class="card pad"><h3 class="card-title">灯效参数</h3>
        <div class="chip-row" style="margin-bottom:14px">${['常亮', '呼吸', '波浪'].map(m => `<button class="chip ${s.rgbMode === m ? 'active' : ''}" data-rgb-mode="${m}">${m}</button>`).join('')}</div>
        <div class="control-list">
          <div class="control-row"><div><strong>渐变颜色</strong><span class="sub">调整多个颜色节点</span></div></div>
          <div class="gradient-bar"></div>
          <div class="control-row"><div><strong>动画速度</strong><span class="sub">控制灯效流动速度</span></div><input type="range" min="20" max="120" value="${s.rgbSpeed}" data-range="rgbSpeed"></div>
          <div class="control-row"><div><strong>灯光亮度</strong><span class="sub">适配白天或夜间使用</span></div><input type="range" min="20" max="100" value="${s.rgbBrightness}" data-range="rgbBrightness"></div>
        </div>
      </section>
    </div>
    <section class="card pad" style="margin-top:18px"><h3 class="card-title">灯效时间轴</h3>
      <div class="timeline"><div class="track"></div><span class="pin" style="left:18%"></span><span class="pin" style="left:48%;border-color:#22c55e"></span><span class="pin" style="left:76%;border-color:#a855f7"></span></div>
    </section>`;
  },

  switches(s) {
    const list = [{ n: '青轴', c: '#0ea5e9', d: 'Clicky / 清脆段落', p: '55g' }, { n: '红轴', c: '#ef4444', d: 'Linear / 线性顺滑', p: '45g' }, { n: '茶轴', c: '#92400e', d: 'Tactile / 轻段落', p: '50g' }];
    return `${pageTitle('轴体与声音体验', '对比不同轴体的手感和触发压力。', '<span class="label">手感测试</span>')}
    <div class="grid3">${list.map(x => `<button class="switch-card ${s.selectedSwitch === x.n ? 'active' : ''}" data-switch-test="${x.n}"><div class="switch-top"><div><strong>${x.n}</strong><p class="sub">${x.d}</p></div><div class="switch-icon" style="--c:${x.c}"></div></div><div class="checks"><span>触发压力 ${x.p}</span></div></button>`).join('')}</div>
    <div class="grid2" style="margin-top:18px">
      <section class="typing-box"><h3 class="card-title">打字测试区</h3><textarea class="typing-line" placeholder="输入文字开始测试...">The quick brown fox jumps over the lazy dog</textarea>${summaryGrid([['WPM', '86'], ['准确率', '98%'], ['声音', s.selectedSwitch], ['延迟', '12ms']])}</section>
      <section class="card pad"><h3 class="card-title">压力曲线</h3><div class="curve"></div>
        <div class="control-list" style="margin-top:14px">
          <div class="control-row"><div><strong>触发行程</strong><span class="sub">2.2mm</span></div><div class="slider" style="--w:52%"><span></span></div></div>
          <div class="control-row"><div><strong>总行程</strong><span class="sub">4.0mm</span></div><div class="slider" style="--w:88%"><span></span></div></div>
        </div>
      </section>
    </div>`;
  },

  share(s) {
    return `${pageTitle('分享与导出', '分享当前键盘配置。', '<span class="label">分享方案</span>')}
    <div class="grid2">
      <section class="card pad"><h3 class="card-title">海报预览</h3><div class="canvas" id="shareCanvas"></div>${summaryGrid([['外壳', s.colorName], ['主题', s.theme], ['轴体', s.switchType], ['灯效', s.lightMode]])}</section>
      <section class="card pad"><h3 class="card-title">分享配置</h3>
        ${summaryGrid([['外壳', s.colorName], ['主题', s.theme], ['轴体', s.switchType], ['灯效', s.lightMode]])}
        <strong style="display:block;margin-top:16px">分享链接</strong>
        <div class="link-row"><input class="link-input" id="shareLink" value="https://keyboard.studio/share/8a7f3c2d"><button class="btn primary" data-action="copy-link">复制链接</button></div>
        <div class="qr-social">
          <div class="qr-box"><h4 style="margin:0 0 12px">二维码分享</h4><div class="fake-qr"></div><p class="sub">扫码查看此配置</p></div>
          <div class="social-box"><h4 style="margin:0 0 12px">社交分享</h4><div class="social-icons"><span class="social-icon" style="--c:#22c55e">微</span><span class="social-icon" style="--c:#ef4444">博</span><span class="social-icon" style="--c:#3b82f6">Q</span><span class="social-icon" style="--c:#6b7280">链</span></div></div>
        </div>
      </section>
    </div>`;
  },

  mybuilds(s) {
    return `${pageTitle('我的方案', '管理已保存、已收藏的键盘配置。', '<div class="chip-row">' + ['全部', '收藏', '草稿', '已分享'].map(t => `<button class="chip ${s.buildTab === t ? 'active' : ''}" data-build-tab="${t}">${t}</button>`).join('') + '</div>')}
    <div class="grid3">
      <div class="card pad"><h3 class="card-title">已保存方案</h3><div class="metric-value">12</div><p class="sub">包含 3 个草稿</p></div>
      <div class="card pad"><h3 class="card-title">收藏方案</h3><div class="metric-value">${s.favoriteCount}</div><p class="sub">本周新增 2 个</p></div>
      <div class="card pad"><h3 class="card-title">分享版本</h3><div class="metric-value">5</div><p class="sub">最近一次今天更新</p></div>
    </div>
    <div class="preset-grid" style="margin-top:18px">
      ${['我的黑白方案', '赛博霓虹', '白灰办公'].map((n, i) => `<article class="preset-card"><div class="favorite active">★</div><div class="thumb"><div class="mini-kb" style="${i === 1 ? '--key:#7c3aed;' : i === 2 ? '--case:#f8fafc;--key:#fff;' : ''}"></div></div><div class="preset-body"><h4>${n}</h4><span class="tag ${i === 0 ? 'green' : i === 2 ? 'amber' : ''}">${i === 0 ? '已分享' : i === 1 ? '草稿' : '收藏'}</span><div class="specs"><div><span>更新时间</span><strong>${i === 0 ? '今天 10:24' : i === 1 ? '昨天' : '2 天前'}</strong></div></div><div class="preset-actions"><button class="mini-btn">继续编辑</button><button class="mini-btn primary" data-screen="share">分享</button></div></div></article>`).join('')}
      <aside class="note-panel"><h4>方案管理</h4><ul><li>重命名、复制、删除方案。</li><li>查看版本变更记录。</li><li>从历史版本恢复配置。</li></ul></aside>
    </div>`;
  },

  states() {
    return `${pageTitle('状态页面', '真实产品中需要清晰处理加载、空结果和错误。', '<span class="label">体验兜底</span>')}
    <div class="status-grid">
      <div class="state-card"><div class="state-icon">◌</div><h3>模型加载中</h3><p class="sub">正在加载 3D 模型与贴图资源</p><div class="progress" style="width:80%;margin-top:18px"><span style="--w:68%"></span></div></div>
      <div class="state-card"><div class="state-icon">🔍</div><h3>没有找到方案</h3><p class="sub">当前筛选条件下没有匹配的方案。</p><button class="btn primary" data-screen="presets">清空筛选条件</button></div>
      <div class="state-card"><div class="state-icon">⚠</div><h3>浏览器兼容提示</h3><p class="sub">设备暂不支持 3D 预览时，将切换为静态预览图。</p><button class="btn">查看兼容说明</button></div>
      <div class="state-card"><div class="state-icon">↻</div><h3>网络加载失败</h3><p class="sub">模型资源加载失败，请检查网络或重试。</p><div class="chip-row"><button class="btn primary" data-action="toast" data-toast="正在重新加载...">重新加载</button><button class="btn">使用默认模型</button></div></div>
    </div>`;
  },

  tech() {
    return `${pageTitle('帮助与兼容说明', '了解设备兼容性和使用建议。', '<span class="label">帮助中心</span>')}
    <div class="metrics">
      <div class="card metric"><div><strong>推荐浏览器</strong><div class="metric-value">Chrome</div><p class="sub">Edge / Safari 也支持</p></div></div>
      <div class="card metric"><div><strong>3D 资源</strong><div class="metric-value">约 2.4MB</div><p class="sub">首次加载后缓存</p></div></div>
      <div class="card metric"><div><strong>移动端预览</strong><div class="metric-value">支持</div><p class="sub">分享链接可打开</p></div></div>
      <div class="card metric"><div><strong>云端保存</strong><div class="metric-value">自动</div><p class="sub">登录后同步</p></div></div>
    </div>
    <div class="grid3">${infoCard('1', '3D 预览卡顿', '可以降低灯效亮度或切换静态预览。')}${infoCard('2', '方案丢失', '登录后会自动同步，也可以手动导出。')}${infoCard('3', '下单确认', '分享链接可提供给客服确认配置。')}</div>`;
  },
};
