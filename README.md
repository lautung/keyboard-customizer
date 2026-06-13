# 3D Keyboard Customizer

基于 Next.js App Router、React、TypeScript 和 Three.js 的 3D 机械键盘定制器。页面保留原型截图中的核心定制区域：顶部导航、3D 预览、配置面板、页脚、Toast、本地保存与分享链接。

## 功能

- React 组件化实现，页面由 Next.js SSR 输出，WebGL 预览在客户端组件中运行。
- 内置可复用 UI 组件库，位于 `src/components/ui/`。
- 使用 `public/glbs/pc_keyboard.glb` 作为默认 3D 模型。
- 支持外壳颜色、键帽主题、轴体类型、灯效模式、RGB 亮度和速度切换。
- 方案库提供 6 套预设方案，支持搜索、收藏和一键应用。
- 我的方案支持把当前配置保存为本地草稿，并可恢复或删除。
- 帮助中心包含模型操作、保存方式、分享链接和部署说明。
- 配置自动保存到 `localStorage`。
- 分享链接包含 `case`、`theme`、`switch`、`light` 查询参数，打开后可恢复配置。

## 本地开发

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:3000`。

## 构建与运行

```bash
npm run build
npm run start
```

## 部署到 Vercel

项目使用标准 Next.js 结构，可直接在 Vercel 导入仓库部署。也可以使用 CLI：

```bash
vercel deploy
```

## 目录说明

- `src/app/`：Next.js App Router 页面和全局样式。
- `src/components/KeyboardCustomizer.tsx`：定制器业务界面。
- `src/components/KeyboardViewer.tsx`：Three.js 预览容器。
- `src/components/ui/`：项目内部 UI 组件库。
- `src/lib/config.ts`：配置类型、选项、持久化和分享参数工具。
- `src/lib/keyboard-scene.ts`：Three.js 场景、GLB 加载和材质同步。
- `glbs/`：用户提供的源模型文件。
- `public/glbs/`：Next.js 静态服务使用的模型文件。
