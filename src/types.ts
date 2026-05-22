export type ColorName = '深空黑' | '银灰' | '月岩白' | '深蓝' | '森林绿' | '樱花粉';
export type ThemeName = '经典黑白' | '霓虹渐变' | '复古灰白' | '粉白渐变' | '纯白极简' | '黑绿对比';
export type SwitchType = '青轴' | '红轴' | '茶轴';
export type LightMode = '常亮' | '呼吸' | '波浪';

export type ScreenId =
  | 'overview' | 'config' | 'advanced' | 'presets' | 'detail'
  | 'hotspots' | 'rgb' | 'switches' | 'share' | 'mybuilds'
  | 'states' | 'tech';

export interface Screen {
  id: ScreenId;
  title: string;
  sub: string;
}

export interface Preset {
  name: string;
  tags: string[];
  tagClasses: string[];
  caseColor: string;
  keyColor: string;
  darkKeyColor: string;
  accentColor: string;
  colorName: ColorName;
  theme: ThemeName;
  switchType: SwitchType;
  lightMode: LightMode;
  desc: string;
}
