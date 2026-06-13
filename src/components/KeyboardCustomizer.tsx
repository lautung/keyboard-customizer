"use client";

import { useEffect, useMemo, useState } from "react";
import { KeyboardViewer } from "@/components/KeyboardViewer";
import {
  Button,
  Card,
  InfoCard,
  OptionButton,
  OptionGroup,
  SectionTitle,
  SummaryList,
  Swatch,
  Toast,
} from "@/components/ui";
import {
  colorOptions,
  configToSearchParams,
  defaultConfig,
  lightOptions,
  presetBuilds,
  readConfigFromSearchParams,
  readConfigFromStorage,
  readFavoriteIds,
  readLocalBuilds,
  saveConfigToStorage,
  saveFavoriteIds,
  saveLocalBuilds,
  switchOptions,
  themeOptions,
  type KeyboardConfig,
  type LocalBuild,
  type PresetBuild,
} from "@/lib/config";

type ActiveView = "customizer" | "presets" | "builds" | "help";

const navItems: Array<{ id: ActiveView; label: string }> = [
  { id: "customizer", label: "定制器" },
  { id: "presets", label: "方案库" },
  { id: "builds", label: "我的方案" },
  { id: "help", label: "帮助中心" },
];

function getSummaryRows(config: KeyboardConfig): Array<[string, string]> {
  return [
    ["外壳颜色", config.color],
    ["键帽主题", config.theme],
    ["轴体类型", config.switchType],
    ["灯效模式", config.lightMode],
  ];
}

function formatBuildTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function KeyboardCustomizer() {
  const [activeView, setActiveView] = useState<ActiveView>("customizer");
  const [config, setConfig] = useState<KeyboardConfig>(defaultConfig);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [localBuilds, setLocalBuilds] = useState<LocalBuild[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const fromParams = readConfigFromSearchParams(new URLSearchParams(window.location.search));
    setConfig(fromParams ?? readConfigFromStorage());
    setFavoriteIds(readFavoriteIds());
    setLocalBuilds(readLocalBuilds());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    saveConfigToStorage(config);
  }, [config, ready]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    saveFavoriteIds(favoriteIds);
  }, [favoriteIds, ready]);

  useEffect(() => {
    if (!ready) {
      return;
    }
    saveLocalBuilds(localBuilds);
  }, [localBuilds, ready]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const summaryRows = useMemo(() => getSummaryRows(config), [config]);

  const filteredPresets = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) {
      return presetBuilds;
    }
    return presetBuilds.filter((preset) =>
      [preset.name, preset.description, preset.config.color, preset.config.theme, preset.config.switchType, ...preset.tags]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [searchTerm]);

  const updateConfig = (next: Partial<KeyboardConfig>) => {
    setConfig((current) => ({ ...current, ...next }));
  };

  const applyConfig = (next: KeyboardConfig, message: string) => {
    setConfig(next);
    setActiveView("customizer");
    setToast(message);
  };

  const resetConfig = () => {
    setConfig(defaultConfig);
    window.history.replaceState(null, "", window.location.pathname);
    setToast("已重置为默认配置");
  };

  const shareConfig = async () => {
    const url = new URL(window.location.href);
    url.search = configToSearchParams(config).toString();
    window.history.replaceState(null, "", url.toString());

    try {
      await window.navigator.clipboard.writeText(url.toString());
      setToast("分享链接已复制");
    } catch {
      setToast("分享链接已生成，可从地址栏复制");
    }
  };

  const toggleFavorite = (presetId: string) => {
    setFavoriteIds((current) =>
      current.includes(presetId) ? current.filter((id) => id !== presetId) : [...current, presetId],
    );
  };

  const saveCurrentBuild = () => {
    const nextBuild: LocalBuild = {
      id: crypto.randomUUID(),
      name: `我的方案 ${localBuilds.length + 1}`,
      createdAt: new Date().toISOString(),
      config,
    };
    setLocalBuilds((current) => [nextBuild, ...current].slice(0, 12));
    setActiveView("builds");
    setToast("当前配置已保存到我的方案");
  };

  const deleteBuild = (buildId: string) => {
    setLocalBuilds((current) => current.filter((build) => build.id !== buildId));
    setToast("方案已删除");
  };

  return (
    <main className="page-shell">
      <div className="artboard">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true" />
            <span>3D Keyboard Customizer</span>
          </div>
          <nav className="top-nav" aria-label="主导航">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={activeView === item.id ? "is-active" : ""}
                onClick={() => setActiveView(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </header>

        {activeView === "customizer" ? (
          <CustomizerView
            config={config}
            summaryRows={summaryRows}
            updateConfig={updateConfig}
            resetConfig={resetConfig}
            shareConfig={shareConfig}
            setToast={setToast}
          />
        ) : null}

        {activeView === "presets" ? (
          <PresetLibraryView
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            presets={filteredPresets}
            favoriteIds={favoriteIds}
            onApply={(preset) => applyConfig(preset.config, `已应用方案：${preset.name}`)}
            onFavorite={toggleFavorite}
          />
        ) : null}

        {activeView === "builds" ? (
          <MyBuildsView
            builds={localBuilds}
            currentConfig={config}
            onSave={saveCurrentBuild}
            onApply={(build) => applyConfig(build.config, `已恢复方案：${build.name}`)}
            onDelete={deleteBuild}
          />
        ) : null}

        {activeView === "help" ? <HelpCenterView /> : null}

        <Footer activeView={activeView} setActiveView={setActiveView} />
      </div>
      <Toast message={toast} />
    </main>
  );
}

function CustomizerView({
  config,
  summaryRows,
  updateConfig,
  resetConfig,
  shareConfig,
  setToast,
}: {
  config: KeyboardConfig;
  summaryRows: Array<[string, string]>;
  updateConfig: (next: Partial<KeyboardConfig>) => void;
  resetConfig: () => void;
  shareConfig: () => void;
  setToast: (message: string) => void;
}) {
  return (
    <section className="workspace">
      <div className="title-row">
        <div>
          <h1>3D 机械键盘定制器</h1>
          <p>查看 3D 预览，一边实时切换外壳、键帽、轴体与灯效。</p>
        </div>
        <Button variant="ghost" onClick={() => setToast("当前配置已实时同步")}>
          实时定制
        </Button>
      </div>

      <div className="customizer-grid">
        <section className="left-column" aria-label="3D 预览区">
          <Card className="preview-card">
            <div className="card-heading">
              <SectionTitle>预览区</SectionTitle>
              <div className="toolbar-pills" aria-label="视图操作">
                <span>拖拽旋转</span>
                <span>滚轮缩放</span>
                <span>右键平移</span>
              </div>
            </div>
            <KeyboardViewer config={config} />
            <div className="viewer-status">
              <span>实时状态</span>
              <div className="status-track">
                <span style={{ width: `${config.brightness}%` }} />
              </div>
              <strong>实时</strong>
            </div>
          </Card>

          <div className="info-grid" aria-label="定制说明">
            <InfoCard index={1} title="外壳材质" body="外壳颜色和材质，决定质感和桌搭风格。" />
            <InfoCard index={2} title="键帽主题" body="选择不同配色、高度和材质，影响视觉和触感。" />
            <InfoCard index={3} title="RGB 灯效" body="灯效可用于夜间氛围、游戏桌搭和个性化展示。" />
          </div>
        </section>

        <aside className="config-panel" aria-label="配置面板">
          <h2>配置面板</h2>

          <OptionGroup index={1} title="外壳颜色">
            <div className="swatch-row">
              {colorOptions.map((item) => (
                <Swatch
                  key={item.name}
                  label={item.name}
                  color={item.value}
                  selected={config.color === item.name}
                  onClick={() => updateConfig({ color: item.name })}
                />
              ))}
            </div>
          </OptionGroup>

          <OptionGroup index={2} title="键帽主题">
            <div className="option-grid option-grid-three">
              {themeOptions.map((item) => (
                <OptionButton
                  key={item.name}
                  selected={config.theme === item.name}
                  onClick={() => updateConfig({ theme: item.name })}
                >
                  {item.name}
                </OptionButton>
              ))}
            </div>
          </OptionGroup>

          <OptionGroup index={3} title="轴体类型">
            <div className="option-grid option-grid-three">
              {switchOptions.map((item) => (
                <OptionButton
                  key={item}
                  selected={config.switchType === item}
                  onClick={() => updateConfig({ switchType: item })}
                >
                  {item}
                </OptionButton>
              ))}
            </div>
          </OptionGroup>

          <OptionGroup index={4} title="灯效模式">
            <div className="option-grid option-grid-three">
              {lightOptions.map((item) => (
                <OptionButton
                  key={item}
                  selected={config.lightMode === item}
                  onClick={() => updateConfig({ lightMode: item })}
                >
                  {item}
                </OptionButton>
              ))}
            </div>
            <div className="slider-stack">
              <label>
                <span>亮度</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.brightness}
                  onChange={(event) => updateConfig({ brightness: Number(event.target.value) })}
                />
              </label>
              <label>
                <span>速度</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={config.speed}
                  onChange={(event) => updateConfig({ speed: Number(event.target.value) })}
                />
              </label>
            </div>
          </OptionGroup>

          <Card className="summary-card">
            <SectionTitle index={5}>当前配置</SectionTitle>
            <SummaryList rows={summaryRows} />
          </Card>

          <div className="panel-actions">
            <Button onClick={resetConfig}>重置配置</Button>
            <Button variant="primary" onClick={shareConfig}>
              分享
            </Button>
          </div>
        </aside>
      </div>
    </section>
  );
}

function PresetLibraryView({
  searchTerm,
  setSearchTerm,
  presets,
  favoriteIds,
  onApply,
  onFavorite,
}: {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  presets: PresetBuild[];
  favoriteIds: string[];
  onApply: (preset: PresetBuild) => void;
  onFavorite: (presetId: string) => void;
}) {
  return (
    <section className="workspace subview">
      <div className="title-row">
        <div>
          <h1>方案库</h1>
          <p>从预设搭配开始，快速套用外壳、键帽、轴体和灯效组合。</p>
        </div>
        <input
          className="search-field"
          value={searchTerm}
          placeholder="搜索风格、颜色或轴体"
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </div>

      <div className="library-grid">
        {presets.map((preset) => {
          const favored = favoriteIds.includes(preset.id);
          return (
            <Card className="preset-card" key={preset.id}>
              <div className="preset-head">
                <div>
                  <h2>{preset.name}</h2>
                  <p>{preset.description}</p>
                </div>
                <button
                  className={favored ? "favorite-button is-selected" : "favorite-button"}
                  onClick={() => onFavorite(preset.id)}
                  aria-label={favored ? "取消收藏" : "收藏方案"}
                >
                  ★
                </button>
              </div>
              <div className="config-chips">
                <span>{preset.config.color}</span>
                <span>{preset.config.theme}</span>
                <span>{preset.config.switchType}</span>
                <span>{preset.config.lightMode}</span>
              </div>
              <div className="tag-row">
                {preset.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className="preset-foot">
                <span>{preset.favorites + (favored ? 1 : 0)} 收藏</span>
                <Button variant="primary" onClick={() => onApply(preset)}>
                  应用方案
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {presets.length === 0 ? (
        <Card className="empty-state">
          <h2>没有找到匹配方案</h2>
          <p>换一个关键词，或清空搜索查看全部预设。</p>
          <Button onClick={() => setSearchTerm("")}>清空搜索</Button>
        </Card>
      ) : null}
    </section>
  );
}

function MyBuildsView({
  builds,
  currentConfig,
  onSave,
  onApply,
  onDelete,
}: {
  builds: LocalBuild[];
  currentConfig: KeyboardConfig;
  onSave: () => void;
  onApply: (build: LocalBuild) => void;
  onDelete: (buildId: string) => void;
}) {
  return (
    <section className="workspace subview">
      <div className="title-row">
        <div>
          <h1>我的方案</h1>
          <p>本地保存当前配置，刷新页面后仍可恢复，不需要登录或后端服务。</p>
        </div>
        <Button variant="primary" onClick={onSave}>
          保存当前方案
        </Button>
      </div>

      <Card className="current-build-card">
        <SectionTitle>当前待保存配置</SectionTitle>
        <SummaryList rows={getSummaryRows(currentConfig)} />
      </Card>

      {builds.length > 0 ? (
        <div className="build-grid">
          {builds.map((build) => (
            <Card className="build-card" key={build.id}>
              <div>
                <h2>{build.name}</h2>
                <p>保存于 {formatBuildTime(build.createdAt)}</p>
              </div>
              <SummaryList rows={getSummaryRows(build.config)} />
              <div className="panel-actions">
                <Button onClick={() => onDelete(build.id)}>删除</Button>
                <Button variant="primary" onClick={() => onApply(build)}>
                  恢复
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="empty-state">
          <h2>还没有保存的方案</h2>
          <p>在定制器里调整配置后，点击保存即可出现在这里。</p>
          <Button variant="primary" onClick={onSave}>
            保存当前方案
          </Button>
        </Card>
      )}
    </section>
  );
}

function HelpCenterView() {
  const faqs = [
    ["模型如何操作？", "在预览区拖拽可旋转视角，滚轮缩放，右键拖拽平移。"],
    ["配置会保存在哪里？", "当前配置、收藏和我的方案都保存在浏览器 localStorage 中。"],
    ["分享链接包含什么？", "分享链接包含外壳、键帽、轴体和灯效参数，打开后会自动恢复。"],
    ["部署需要后端吗？", "当前版本是静态前端应用，可直接部署到 Vercel。"],
  ];

  return (
    <section className="workspace subview">
      <div className="title-row">
        <div>
          <h1>帮助中心</h1>
          <p>查看定制器、方案库、本地保存和分享链接的使用说明。</p>
        </div>
      </div>

      <div className="help-grid">
        {faqs.map(([title, body]) => (
          <Card className="help-card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </Card>
        ))}
      </div>

      <Card className="guide-card">
        <SectionTitle>推荐流程</SectionTitle>
        <div className="guide-steps">
          <span>1. 在方案库选择一个预设</span>
          <span>2. 回到定制器微调颜色、轴体和灯效</span>
          <span>3. 保存到我的方案或复制分享链接</span>
        </div>
      </Card>
    </section>
  );
}

function Footer({
  activeView,
  setActiveView,
}: {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}) {
  return (
    <footer className="footer">
      <span>3D Keyboard Customizer</span>
      <div>
        {navItems.map((item) => (
          <button
            key={item.id}
            className={activeView === item.id ? "is-active" : ""}
            onClick={() => setActiveView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <strong>方案本地保存 · 支持分享</strong>
    </footer>
  );
}
