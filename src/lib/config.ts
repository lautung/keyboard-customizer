export type ColorName = "深空黑" | "银灰" | "月岩白" | "深蓝" | "森林绿" | "樱花粉";
export type ThemeName =
  | "经典黑白"
  | "霓虹渐变"
  | "复古灰白"
  | "粉白渐变"
  | "纯白极简"
  | "黑绿对比";
export type SwitchType = "青轴" | "红轴" | "茶轴";
export type LightMode = "常亮" | "呼吸" | "波浪" | "涟漪" | "打字响应";

export type KeyboardConfig = {
  color: ColorName;
  theme: ThemeName;
  switchType: SwitchType;
  lightMode: LightMode;
  brightness: number;
  speed: number;
};

export type ColorOption = {
  name: ColorName;
  value: string;
};

export type ThemeOption = {
  name: ThemeName;
  keys: string[];
  accent: string;
};

export type PresetBuild = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  favorites: number;
  config: KeyboardConfig;
};

export type LocalBuild = {
  id: string;
  name: string;
  createdAt: string;
  config: KeyboardConfig;
};

export const STORAGE_KEY = "keyboard-customizer-config-v2";
export const FAVORITES_KEY = "keyboard-customizer-favorites-v1";
export const BUILDS_KEY = "keyboard-customizer-builds-v1";

export const colorOptions: ColorOption[] = [
  { name: "深空黑", value: "#080b12" },
  { name: "银灰", value: "#5f7fbf" },
  { name: "月岩白", value: "#eef3f7" },
  { name: "深蓝", value: "#172f80" },
  { name: "森林绿", value: "#0e6a3b" },
  { name: "樱花粉", value: "#ff7189" },
];

export const themeOptions: ThemeOption[] = [
  { name: "经典黑白", keys: ["#f8fafc", "#101827"], accent: "#2f6df6" },
  { name: "霓虹渐变", keys: ["#4f7cff", "#ff58a6", "#38d7ff"], accent: "#2f6df6" },
  { name: "复古灰白", keys: ["#e7e1d6", "#9da3ad", "#2f3645"], accent: "#64748b" },
  { name: "粉白渐变", keys: ["#fff5f7", "#ffb3c7", "#ff6f91"], accent: "#ff6f91" },
  { name: "纯白极简", keys: ["#ffffff", "#e9eef5"], accent: "#94a3b8" },
  { name: "黑绿对比", keys: ["#101827", "#0fbf72"], accent: "#0fbf72" },
];

export const switchOptions: SwitchType[] = ["青轴", "红轴", "茶轴"];
export const lightOptions: LightMode[] = ["常亮", "呼吸", "波浪", "涟漪", "打字响应"];

export const defaultConfig: KeyboardConfig = {
  color: "银灰",
  theme: "霓虹渐变",
  switchType: "青轴",
  lightMode: "打字响应",
  brightness: 72,
  speed: 58,
};

export const presetBuilds: PresetBuild[] = [
  {
    id: "classic-black",
    name: "经典黑白",
    description: "低调办公和长时间输入场景，视觉稳定，适合绝大多数桌面。",
    tags: ["办公", "低调", "耐看"],
    favorites: 128,
    config: { color: "深空黑", theme: "经典黑白", switchType: "茶轴", lightMode: "常亮", brightness: 44, speed: 36 },
  },
  {
    id: "neon-city",
    name: "霓虹都市",
    description: "高对比键帽和动态灯效，更适合游戏桌搭和夜间氛围。",
    tags: ["游戏", "RGB", "高对比"],
    favorites: 246,
    config: { color: "银灰", theme: "霓虹渐变", switchType: "青轴", lightMode: "打字响应", brightness: 78, speed: 66 },
  },
  {
    id: "retro-future",
    name: "复古未来",
    description: "灰白键帽搭配深蓝外壳，保留复古感，同时不显沉闷。",
    tags: ["复古", "设计", "平衡"],
    favorites: 176,
    config: { color: "深蓝", theme: "复古灰白", switchType: "茶轴", lightMode: "呼吸", brightness: 54, speed: 42 },
  },
  {
    id: "sakura",
    name: "樱花物语",
    description: "柔和粉白配色，适合轻桌搭和展示型工作区。",
    tags: ["柔和", "粉色", "展示"],
    favorites: 154,
    config: { color: "樱花粉", theme: "粉白渐变", switchType: "红轴", lightMode: "涟漪", brightness: 62, speed: 48 },
  },
  {
    id: "geek-green",
    name: "极客乐园",
    description: "黑绿对比与森林绿外壳，强调清晰识别和技术感。",
    tags: ["极客", "黑绿", "清晰"],
    favorites: 201,
    config: { color: "森林绿", theme: "黑绿对比", switchType: "青轴", lightMode: "波浪", brightness: 68, speed: 74 },
  },
  {
    id: "minimal-white",
    name: "极简主义",
    description: "纯白主题和月岩白外壳，适合干净、克制的桌面环境。",
    tags: ["极简", "白色", "清爽"],
    favorites: 119,
    config: { color: "月岩白", theme: "纯白极简", switchType: "红轴", lightMode: "常亮", brightness: 32, speed: 28 },
  },
];

const queryMap = {
  color: "case",
  theme: "theme",
  switchType: "switch",
  lightMode: "light",
} as const;

function inList<T extends string>(value: string | null | undefined, list: readonly T[], fallback: T) {
  return value && list.includes(value as T) ? (value as T) : fallback;
}

function clampNumber(value: unknown, fallback: number) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(100, Math.max(0, parsed));
}

export function sanitizeConfig(value: Partial<KeyboardConfig> | null | undefined): KeyboardConfig {
  return {
    color: inList(value?.color, colorOptions.map((item) => item.name), defaultConfig.color),
    theme: inList(value?.theme, themeOptions.map((item) => item.name), defaultConfig.theme),
    switchType: inList(value?.switchType, switchOptions, defaultConfig.switchType),
    lightMode: inList(value?.lightMode, lightOptions, defaultConfig.lightMode),
    brightness: clampNumber(value?.brightness, defaultConfig.brightness),
    speed: clampNumber(value?.speed, defaultConfig.speed),
  };
}

export function readConfigFromStorage() {
  if (typeof window === "undefined") {
    return defaultConfig;
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? sanitizeConfig(JSON.parse(saved) as Partial<KeyboardConfig>) : defaultConfig;
  } catch {
    return defaultConfig;
  }
}

export function saveConfigToStorage(config: KeyboardConfig) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function readFavoriteIds() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(FAVORITES_KEY);
    const parsed = saved ? (JSON.parse(saved) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function saveFavoriteIds(ids: string[]) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

export function readLocalBuilds() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const saved = window.localStorage.getItem(BUILDS_KEY);
    const parsed = saved ? (JSON.parse(saved) as Array<Partial<LocalBuild>>) : [];
    return Array.isArray(parsed)
      ? parsed
          .filter((item) => item.id && item.name && item.createdAt && item.config)
          .map((item) => ({
            id: String(item.id),
            name: String(item.name),
            createdAt: String(item.createdAt),
            config: sanitizeConfig(item.config),
          }))
      : [];
  } catch {
    return [];
  }
}

export function saveLocalBuilds(builds: LocalBuild[]) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(BUILDS_KEY, JSON.stringify(builds));
}

export function readConfigFromSearchParams(params: URLSearchParams) {
  const partial: Partial<KeyboardConfig> = {
    color: (params.get(queryMap.color) ?? undefined) as ColorName | undefined,
    theme: (params.get(queryMap.theme) ?? undefined) as ThemeName | undefined,
    switchType: (params.get(queryMap.switchType) ?? undefined) as SwitchType | undefined,
    lightMode: (params.get(queryMap.lightMode) ?? undefined) as LightMode | undefined,
  };

  const hasKnownParam = Object.values(queryMap).some((key) => params.has(key));
  return hasKnownParam ? sanitizeConfig(partial) : null;
}

export function configToSearchParams(config: KeyboardConfig) {
  const params = new URLSearchParams();
  params.set(queryMap.color, config.color);
  params.set(queryMap.theme, config.theme);
  params.set(queryMap.switchType, config.switchType);
  params.set(queryMap.lightMode, config.lightMode);
  return params;
}

export function getColorValue(name: ColorName) {
  return colorOptions.find((item) => item.name === name)?.value ?? colorOptions[0].value;
}

export function getTheme(name: ThemeName) {
  return themeOptions.find((item) => item.name === name) ?? themeOptions[0];
}
