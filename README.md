# 海畔 · 官网

海畔（HaiPan）的静态官网。四个页面，无构建步骤、无外部依赖，Netlify 与 GitHub Pages 均可直接从 `main` 分支部署。

## 页面

| 页面 | 内容 |
| --- | --- |
| `index.html` | 首屏、核心功能、界面一览、获取海畔 |
| `docs.html` | 使用文档：安装、登录、课表、成绩考试、修读学分、空教室、情侣课表、提醒组件、生活电费、外观主题、校外访问、常见问题 |
| `notes.html` | 使用须知：项目说明、账号设备、数据与隐私、公网通道、使用边界、下载更新、免责声明、反馈 |
| `changelog.html` | 版本记录：v1.0.0 至 v2.0.0，时间线折叠卡片 |

## 目录结构

```
index.html          首页
docs.html           使用文档（12 章，左侧粘性目录）
notes.html          使用须知（8 章）
changelog.html      版本记录（6 个版本）
assets/
  site.css          全站样式与双主题令牌
  site.js           主题切换、页面过渡、轮播、目录高亮
  favicon.png       站点图标
  icon-256.png      下载卡图标（浅色）
  icon-256-dark.png 下载卡图标（深色）
  mark-ink.png      品牌标识（浅色）
  mark-white.png    品牌标识（深色）
  screens/*.webp    五张界面截图（透明底，720×1607）
README.md
```

## 设计与交互

- 配色为水墨莫兰迪，微灰纸面底 + 白色卡片 + 雾蓝强调色；令牌取自 App 的 `ink_tokens.dart`
- 明暗双主题，首帧前写入 `data-theme`，切换时整页交叉淡入，同步 `theme-color`
- 站内跳转分层淡出淡入，锚点与外链不拦截
- 文案为产品发布与标准文档文体：陈述功能与结果，不写实现细节
- 首页堆叠轮播：桌面滚轮切、手机横向滑、点击后层卡片、方向键切
- 顶栏常驻磨砂玻璃，底边显示阅读进度
- 全部动效遵循 `prefers-reduced-motion`

## 修改指引

- **下载地址**：指向 `releases/latest/download/haipan-app-release.apk`，发新版无需改页面
- **配色与圆角**：`assets/site.css` 顶部的 CSS 变量
- **轮播文案**：`index.html` 中 `.deck-card` 的 `data-title` / `data-cap`
- **新增章节**：在对应页面加 `<section class="doc-section" id="...">`，并在 `.toc` 补一条同名链接
- **发新版**：在 `changelog.html` 顶部插入版本卡片，并把上一版的 `now` 类与「当前版本」标签移走

## 部署

- **Netlify**：连接 `main` 分支，Build command 与 Publish directory 均留空
- **GitHub Pages**：Settings → Pages，Source 选 Deploy from a branch，`main` / `(root)`
- 推送到 `main` 后自动部署

## 相关仓库

- 应用源码与 Release：https://github.com/QingYu327/HaiPan
- 最新安装包：https://github.com/QingYu327/HaiPan/releases/latest

## 免责声明

本项目为个人开源项目，仅供学习与个人使用。软件按「现状」提供，不附带任何明示或默示担保。
