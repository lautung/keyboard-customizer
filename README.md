# 3D Keyboard Customizer

在线 3D 机械键盘定制器，支持实时预览外壳颜色、键帽主题、轴体类型和 RGB 灯效。

## 功能

- **3D 实时预览** — 基于 Three.js 的 WebGL 渲染，支持旋转、缩放
- **外壳颜色** — 深空黑、银灰、月岩白、深蓝、森林绿、樱花粉
- **键帽主题** — 经典黑白、霓虹渐变、复古灰白、粉白渐变、纯白极简、黑绿对比
- **轴体选择** — 青轴、红轴、茶轴
- **RGB 灯效** — 常亮、呼吸、波浪模式
- **预设方案库** — 精选配色方案一键应用
- **分享导出** — 生成分享链接

## 技术栈

- [Three.js](https://threejs.org/) — 3D 渲染
- [Vite](https://vitejs.dev/) — 构建工具
- TypeScript — 类型安全

## 快速开始

```bash
npm install
npm run dev
```

浏览器访问 `http://localhost:3000`。

## 构建

```bash
npm run build
npm run preview
```

## 项目结构

```
src/
├── main.ts              # 入口：状态管理、事件处理、渲染循环
├── types.ts             # 类型定义
├── scene/
│   ├── keyboard.ts      # GLB 模型加载、部件分类、颜色更新
│   ├── lights.ts        # 场景灯光配置
│   └── materials.ts     # 材质工厂
├── ui/
│   ├── screens.ts       # 12 个屏幕的渲染函数
│   └── components.ts    # 通用 UI 组件
└── styles/
    └── main.css         # 全局样式
public/
└── models/
    └── keyboard.glb     # 96 键 3D 键盘模型
```

## License

MIT
