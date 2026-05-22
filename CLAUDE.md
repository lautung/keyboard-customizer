# CLAUDE.md

本文件为 Claude Code (claude.ai/code) 在本仓库中工作时提供指引。

## 项目概述

3D 键盘定制器 —— 一个单页 HTML 原型，用于可视化定制机械键盘（外壳颜色、键帽主题、轴体类型、RGB 灯光）。界面文本为简体中文。

## 项目结构

整个应用为一个独立文件：
- `docs/3_d_keyboard_customizer_prototype_html_v1.html` —— 所有 CSS、HTML、JS 均内嵌

无构建系统、无框架、无依赖、无测试。直接用浏览器打开 HTML 文件即可运行。

## 架构

应用为单页多屏原型：

- **CSS**（压缩，约 14 行）：CSS 自定义属性实现主题系统，纯 CSS 3D 键盘（`perspective`/`rotateX`/`transform-style: preserve-3d`），以及卡片、滑块、弹窗、通知等组件样式。
- **HTML**：侧边栏导航 + 主工作区布局（最大宽度 1440px）。
- **JS**（压缩，约 13 行）：`screens` 数组定义 12 个视图。每个屏幕有对应的 `renderers` 渲染函数，通过模板字符串生成 HTML。单一 `state` 对象管理当前屏幕、选项和搜索状态。事件处理使用委托式 click/input 监听。

### 12 个屏幕

`overview`（总览）· `config`（配置）· `advanced`（高级）· `presets`（预设库）· `detail`（详情）· `hotspots`（热点）· `rgb`（灯光）· `switches`（轴体）· `share`（分享）· `mybuilds`（我的方案）· `states`（状态）· `tech`（帮助）

### 关键数据

- **6 个预设方案**：经典黑白、霓虹都市、复古未来、樱花物语、极客乐园、极简主义
- **5 个键盘热点区域**：外壳材质、键帽主题、RGB 灯光、轴体结构、连接方式

## 开发方式

- 无构建步骤 —— 编辑 HTML 文件后刷新浏览器。
- JS 和 CSS 均为压缩格式。编辑时若改动较多，建议先格式化再修改。
