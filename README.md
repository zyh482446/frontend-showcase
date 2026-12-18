# Frontend Showcase · 3D Interactive & Multi-Stack Monorepo

> **在线交互展台（GitHub Pages）**：https://zyh482446.github.io/frontend-showcase/  
> 一个 pnpm Monorepo 下的三套生产级前端工程（**Vue 3.5 + React 19 / TS 7 + Nuxt 4 SSR**），共享 **294 枚 DTCG 2025.10 设计令牌**与 **19 个 Reka UI 无障碍组件**，并为每个模块打造独立视觉性格与实时 3D 交互舞台（Three.js WebGL + Canvas2D 3D 无缝回退）。

| 模块 | 目录 | 技术栈 | 3D 交互与核心工程亮点 |
| --- | --- | --- | --- |
| **Forge · AI Agent 工作台** | `apps/agent-nuxt` | Nuxt 4 SSR、Three.js、Nitro SSE、@xyflow/vue、DOMPurify、Shiki | 炽焰激光橙视觉、Three.js 3D 管线星核 + 首屏 3 场景活沙箱、Nitro BFF 流式对话、脉冲能量工作流画布 |
| **Pulse · 实时数据指挥舱** | `apps/console-react` | React 19、TypeScript 7、Three.js、Web Worker、ECharts、motion、Radix | 航天荧光青视觉、WebGL 3D 边缘拓扑球体（节点点击联动全局筛选）、160 evt/s Worker 流、时间轴回放、2560×1440 大屏 |
| **Ops Console · 运营中后台** | `apps/admin-vue` | Vue 3.5、Pinia + Colada、TanStack Table/Virtual、ECharts、vue-i18n、MSW | 翠玉玻璃企服视觉、3D 磁吸倾斜 KPI 卡、10 万行虚拟滚动表、JSON Schema 审批表单、按钮级 RBAC、⌘K 命令面板 |
| **设计令牌引擎** | `packages/tokens` | Style Dictionary 5、DTCG 2025.10 | 三层语义令牌 → CSS 变量 + TS 类型 + 文档页，294 令牌 × 2 主题 |
| **共享组件库** | `packages/ui-vue` | Vue 3.5、Reka UI、Storybook 11 | 19 无障碍组件 + 2 composable，axe-core serious/critical 0 违规 |
| **作品集总门户** | `portfolio/` | 纯静态 HTML + CSS + 原生 60fps 3D 透视引擎 | 极光陶瓷白 3D 架构星环、4 套实时令牌皮肤切换、一屏漫游空间展台与全屏高清灯箱 |

### 实机渲染预览

| Forge · 3D 执行星核与脉冲工作流 | Pulse · WebGL 3D 拓扑指挥舱 | Ops Console · 翠玉玻璃中后台 |
| :---: | :---: | :---: |
| ![Forge 3D Agent 工作台](./portfolio/assets/agent-workflows.png) | ![Pulse 3D 实时指挥舱](./portfolio/assets/console-live.png) | ![Ops Console 企业中后台](./portfolio/assets/admin-dashboard.png) |

## 快速开始

```bash
pnpm install
pnpm run build:packages     # 生成 tokens 与组件库产物（应用与入口页都依赖它）

pnpm run dev:admin          # http://localhost:5173
pnpm run dev:console        # http://localhost:5174
pnpm run dev:agent          # http://localhost:3000
pnpm run storybook          # http://localhost:6006
```

打开作品集入口页：先 `pnpm run build:packages`，再用浏览器直接打开 `portfolio/index.html`（详见 `portfolio/README.md`）。

## 常用命令

在仓库根目录执行：

```bash
pnpm run typecheck          # 全仓类型检查（pnpm -r typecheck）
pnpm run test               # 全仓单元测试
pnpm run lint               # oxlint
pnpm run build              # 共享包 + 三个应用的生产构建
pnpm run test:e2e           # 三个应用的 Playwright E2E

# 单个包
pnpm --filter @showcase/admin-vue run test
pnpm --filter @showcase/console-react run test:e2e
```

E2E 约定：每个应用的 Playwright 配置自带端口（`E2E_PORT`）、`reuseExistingServer: false`，并用 `pnpm exec vite --port … --strictPort` 启动自己的 dev server——复用端口上已有的进程会静默测到别人的服务。浏览器安装：`pnpm --filter <app> exec playwright install chromium`；默认 CDN 不可达时加 `PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright`。

## 设计系统

- **令牌**：`packages/tokens` 用 DTCG 格式声明三层（Primitive / Semantic / Component），构建出 `dist/tokens.css`、类型声明与 `dist/tokens.html` 文档页。组件只引用语义层与组件层。
- **组件库**：`packages/ui-vue` 基于 Reka UI 无头原语，样式全部来自令牌；每个组件的 spec 里带 axe 断言（serious / critical 违规必须为 0）。
- **本地化接缝**：组件库自带的字符串（命令面板快捷键提示、toast / 对话框的可访问名称、placeholder 等回退值）默认中文，应用通过 `setUiLabels()` 跟随自己的语言。

## 工程实践

- **TypeScript 版本分治**：Vue 三包固定 TS 6（vue-tsc 与 TS 7 不兼容），React 应用用 TS 7，见 `docs/adr/0001-typescript-version-split.md`。
- **Mock 优先**：MSW 拦截全部请求；Agent 工作台使用服务端确定性 Mock LLM（真实提供商通过环境变量开启，密钥只在服务端）。演示可复现、无外网依赖。
- **CI**：`.github/workflows/ci.yml` 三个 job——packages（令牌 + 组件库 + Storybook）、apps（typecheck / test / build）、e2e（Playwright）。
- **提交规范**：commitlint（Conventional Commits）+ pre-commit `oxlint`。

## 目录结构

```
apps/
  admin-vue/      项目 A：Vue 3.5 运营中后台
  console-react/  项目 B：React 19 实时数据指挥舱
  agent-nuxt/     项目 C：Nuxt 4 AI Agent 工作台
packages/
  tokens/         DTCG 设计令牌 → CSS 变量 / 类型 / 文档页
  ui-vue/         Vue 3 组件库（Reka UI + 令牌 + Storybook）
portfolio/        静态作品集入口页与截图脚本
docs/
  adr/            架构决策记录
  acceptance.md   验收汇总（验证了什么、没验证什么）
```

每个应用与包都有自己的 README，含功能地图、架构说明与已知限制。

## 已知限制

- `apps/agent-nuxt`：`openai-compatible` 真实提供商路径未实测（默认走 Mock）；工作流画布状态仅在内存；SSE 不支持 `Last-Event-ID` 断点续传。
- `apps/admin-vue`：仪表盘路由的 ECharts chunk 超过 500 kB（Vite 会给出警告），已按路由懒加载。
- 三个应用的数据均为确定性 Mock 数据，没有后端。
