# 言构（YanGou / Vibe Prompt Compiler）项目交接文档

> 快照时间：2026-12-01（Asia/Shanghai）
> 当前源码版本：`v0.3.3`（本地工作区，待提交/发布）
> 当前分支：`main`
> 基线提交：`f4b8f2a feat: add window pinning and integrated workspace styling`
> 仓库：[lvhuana2336/vibe-prompt-compiler](https://github.com/lvhuana2336/vibe-prompt-compiler)

> 说明：本文件依据当前仓库代码、Git 历史、GitHub Release、Actions 状态和已有对话整理。无法从代码确认的事项会标注“待确认”。v0.3.3 已完成依赖安全升级、更新检查修复、窗口置顶与工作台视觉调整，等待提交和发布。

## 1. 项目一句话概述

言构是一款本地优先的意图编译器：既能将自然语言开发需求转换成可执行的 AI 编程提示词，也能生成商务写作、数据分析、营销内容和办公文档结构的提示词。项目同时提供 Web、Windows Electron 桌面版、PWA 与 Capacitor Android 工程底座。

## 2. 项目目标与范围

### 要做什么

- 接收普通自然语言需求，例如“做一个喝水提醒小程序”。
- 在本地识别任务类型、产品形态、功能、技术栈、视觉方向和缺失上下文。
- 最多生成 3 个真正影响交付的追问。
- 对需求进行六维评分：目标、场景、交互、约束、验收、技术可执行性。
- 输出执行版、分步版、精简版提示词，以及需求规格和验收清单。
- 针对 Codex、Claude Code、Cursor、Lovable / Bolt 调整提示词约束。
- 生成商务写作、数据分析和营销内容提示词。
- 支持通用文本、PPT、Word、Excel、PDF 和图像提示词的专属结构。
- 通过功能抽屉选择工作类型、具体场景、产出格式和目标 AI/办公工具。
- 可选接入多家模型服务；模型失败时保留本地结果。
- 支持 Windows 桌面自动检查更新、中文更新说明和手动检查。
- 支持本地持久化设置、历史记录、备份恢复、JSON 导入导出。
- 支持主题、日夜模式、仅文字缩放、输入框透明度和自定义壁纸。
- 支持 Android 可安装 PWA；保留 Capacitor 原生 Android 工程。

### 不做什么

- 当前不是代码生成器或 IDE，不直接执行用户开发任务。
- 当前不直接生成 PPTX、DOCX、XLSX、PDF 或图片文件，只生成提示词与结构骨架。
- 当前没有账号、云同步、多人协作、数据库或服务端用户体系。
- 当前不训练模型，不代理第三方模型额度。
- 当前版本不自动静默安装未签名的 Windows 更新。
- 当前版本不提供已签名 Android APK。
- 当前不保证 GitHub Pages 上的公开 PWA 能直接调用模型：该静态站点没有 `/api` 后端。

### 核心用户与场景

- 不懂技术术语、但想用 AI 编程工具做产品的普通用户。
- 使用 AI 编程工具时反复返工、需求描述不完整的开发者。
- 需要把模糊产品想法快速整理为开发任务和验收标准的团队。
- 需要商务写作、数据分析或营销内容的普通办公用户。
- 使用 OpenAI-compatible 中转站的用户。
- 希望在本机离线完成需求拆解、不传输原始需求隐私的用户。

## 3. 当前状态总览

### 已完成

- 本地需求编译器、评分、追问、提示词和验收清单。
- 商务写作、数据分析和营销内容本地提示词编译器。
- 文本、PPT、Word、Excel、PDF、图像提示词六类产出格式。
- 单一功能摘要入口和功能抽屉。
- 响应式 Web 工作台。
- Windows Electron 桌面版和 NSIS 安装包。
- GitHub Release 自动/手动更新检查、版本缓存隔离和中文 Release Notes。
- 13 个模型入口，包括 DragonAPI / New API 中转站。
- OpenAI Responses、OpenAI-compatible Chat Completions、Anthropic Messages、Gemini Generate Content 适配。
- Base URL 规范化、`/models` 连接测试、协议回退和错误分类。
- PWA 清单、Service Worker、离线应用壳和公开 GitHub Pages。
- Capacitor Android 工程、图标和启动页。
- 桌面设置、历史文件和壁纸的本地持久化。
- 五套主题、日夜模式、仅文字缩放、输入框透明度、自定义壁纸。
- 四套专业工具主题分别配套由即梦生成并压缩的 WebP 背景壁纸。
- 历史记录开关、20/50/100/200 条上限、删除和 JSON 导出导入。
- 按钮悬停、按压、涟漪和状态过渡动效。
- MIT License、README、CHANGELOG、SECURITY、CONTRIBUTING。
- CI、CodeQL、Dependabot、GitHub Pages 和 Windows Release 工作流。

### 进行中

- v0.3.2 已完成本地实现和自动验收，等待代码审阅、提交、版本发布与线上核验。
- 公开 PWA 的模型调用后端尚未部署；当前可靠能力是本地编译模式。
- Windows 更新只支持“检查 + 打开 Release”，不支持未签名静默安装。

### 未开始

- Windows 代码签名证书配置。
- Android 正式签名 APK、Google Play 发布和真机测试。
- 托管模型代理的鉴权、限流、CORS 和部署。
- 完整 TypeScript 迁移。[待确认是否需要]
- 组件级自动化测试和 Android  instrumentation 测试。
- 真实版本 A → B 自动更新安装测试。

### 当前可运行程度

- Web 开发/生产服务：可运行。
- Windows 桌面：可运行，v0.3.1 安装包已发布。
- 公开 PWA：在线可访问。
- Android PWA：可作为 PWA 安装。
- Capacitor Android：工程可同步，但当前机器没有 Android SDK，未生成/验证 APK。

当前公开地址：

- PWA：<https://lvhuana2336.github.io/vibe-prompt-compiler/>
- Release：<https://github.com/lvhuana2336/vibe-prompt-compiler/releases/tag/v0.3.1>
- Windows 安装包：<https://github.com/lvhuana2336/vibe-prompt-compiler/releases/download/v0.3.1/YanGou-Setup-0.3.1.exe>

## 4. 技术栈与关键依赖

### 语言与工具链

| 类别 | 当前选型 |
| --- | --- |
| 语言 | JavaScript ESM，无 TypeScript |
| 前端 | React 19.3.1 |
| 构建 | Vite 8.3.5 |
| 开发服务器 | Express 5 + Vite middleware |
| 桌面 | Electron 45.0.0 |
| Windows 打包 | electron-builder 26.18.0 + NSIS |
| Android 容器 | Capacitor 8.6.0 |
| 测试 | Node.js `node:test` + Playwright Core |
| 包管理 | pnpm 11.19.0 |
| 本地验证环境 | Node.js 24.19.0、Windows |
| 数据库 | 无 |

### 关键第三方库

| 依赖 | 用途 |
| --- | --- |
| `react`, `react-dom` | UI |
| `lucide-react` | 图标 |
| `express` | 本地 API、静态文件和 SPA 回退 |
| `electron` | Windows 窗口、IPC、更新检查 |
| `electron-builder` | NSIS 安装包 |
| `@capacitor/core`, `@capacitor/android` | Android WebView 容器 |
| `@capacitor/cli` | Android 工程同步和打开 |
| `playwright-core` | 浏览器视觉验收、图标和启动页生成 |

### 版本注意事项

- `package.json` 要求 Node.js `>=22.12.0`，CI 使用 Node.js 24。
- 使用 `pnpm-lock.yaml`，不要混用 npm/yarn。
- `pnpm-workspace.yaml` 允许 `esbuild`、`electron`、`electron-winstaller` 构建脚本。
- Electron 二进制下载在受限网络下可能需要镜像；当前机器历史使用 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`。
- Android `minSdkVersion=24`、`targetSdkVersion=36`、`compileSdkVersion=36`。
- 当前远端存在 5 个已通过 CI/CodeQL、尚未合并的 Dependabot PR：
  - #8 `actions/configure-pages` 5 → 6
  - #9 `actions/deploy-pages` 4 → 5
  - #10 `actions/upload-pages-artifact` 3 → 5
  - #14 生产依赖组：Lucide 1.72.0、Capacitor 8.6.2 组更新
  - #15 开发依赖组：Vite 8.3.8、React 插件 6.3.0、Electron 45.3.1、Playwright 1.65.0 等

## 5. 项目结构与文件说明

### 核心目录树

```text
.
├─ electron/
│  ├─ main.mjs
│  ├─ data-store.mjs
│  ├─ preload.cjs
│  └─ update-manager.mjs
├─ server/
│  ├─ app.mjs
│  ├─ index.mjs
│  └─ model-adapters.mjs
├─ shared/
│  ├─ provider-endpoints.mjs
│  └─ update-utils.mjs
├─ src/
│  ├─ App.jsx
│  ├─ main.jsx
│  ├─ styles.css
│  ├─ data/providers.js
│  ├─ data/scenes.js
│  └─ lib/
│     ├─ compiler.js
│     ├─ content-compiler.js
│     ├─ user-data.js
│     └─ platform.js
├─ tests/
├─ public/
│  ├─ manifest.webmanifest
│  ├─ sw.js
│  ├─ favicon.svg
│  └─ icons/
├─ android/
├─ scripts/
│  ├─ release-notes.mjs
│  └─ visual-check.mjs
├─ docs/screenshots/
├─ .github/workflows/
├─ build/
├─ package.json
├─ vite.config.js
├─ electron-builder.yml
├─ capacitor.config.json
└─ pnpm-lock.yaml
```

### 关键文件职责

| 文件 | 职责 |
| --- | --- |
| `src/App.jsx` | 主界面、应用状态、开发/内容编译流程、功能抽屉、模型配置、历史、设置、更新 UI 和按钮涟漪。仍是最大的单文件。 |
| `src/lib/compiler.js` | 核心本地编译器：任务/产品/技术识别、追问、评分、提示词模板、AI 结果合并。 |
| `src/lib/content-compiler.js` | 商务写作、数据分析、营销内容以及六类产出格式的本地提示词编译。 |
| `src/data/scenes.js` | 创作方向、具体场景、产出格式和目标 AI/办公工具注册表。 |
| `src/data/providers.js` | 13 个模型预设、4 个编程工具预设和 6 种任务类型。 |
| `src/lib/platform.js` | Capacitor 平台检测、远端 API Base URL 和平台名称。 |
| `src/lib/user-data.js` | 浏览器 IndexedDB/localStorage 与 Electron IPC 数据适配层。 |
| `src/styles.css` | 全站视觉系统、响应式布局、按钮动效。 |
| `src/main.jsx` | React 挂载与 PWA Service Worker 注册。 |
| `server/app.mjs` | Express API、静态文件、SPA 回退、CSP Header。 |
| `server/model-adapters.mjs` | 多模型调用、协议回退、响应解析、连接探测。 |
| `server/index.mjs` | 独立 Web/开发服务入口。 |
| `shared/provider-endpoints.mjs` | OpenAI-compatible Base URL 归一化和协议预览。 |
| `shared/update-utils.mjs` | 版本比较、Release 说明清理。 |
| `electron/main.mjs` | Electron 生命周期、随机回环端口、窗口、IPC。 |
| `electron/data-store.mjs` | 桌面设置/历史 JSON、原子写入、备份恢复和壁纸存储。 |
| `electron/preload.cjs` | `contextBridge` 安全桥接。 |
| `electron/update-manager.mjs` | GitHub Release 更新检查、版本匹配缓存、存储估算和官方链接打开。 |
| `public/sw.js` | PWA 离线缓存。缓存名当前为 `yangou-v0.3.1`。 |
| `capacitor.config.json` | Android App ID、`webDir`、HTTPS scheme、CapacitorHttp。 |
| `android/` | Capacitor 生成的 Android Studio/Gradle 工程。 |
| `scripts/visual-check.mjs` | 首页、结果页、设置、移动端、更新提示的 Playwright 验收。 |
| `scripts/release-notes.mjs` | 从中文 CHANGELOG 提取当前版本并生成 Release Notes。 |
| `.github/workflows/ci.yml` | push/PR 测试与 Web 构建。 |
| `.github/workflows/release.yml` | `v*` 标签生成 Windows 安装包并创建 Release。 |
| `.github/workflows/pages.yml` | main 推送后构建并部署 PWA 到 GitHub Pages。 |

### 入口与配置

- Electron 入口：`electron/main.mjs`，由 `package.json#main` 指定。
- Web 开发入口：`server/index.mjs --dev`。
- React 入口：`src/main.jsx`。
- Vite 配置：`vite.config.js`。
- Windows 打包：`electron-builder.yml`。
- Android：`capacitor.config.json` + `android/`。

## 6. 运行、构建与部署

### 本地启动

```powershell
cd D:\code\prompt
pnpm install
pnpm dev
```

访问 <http://127.0.0.1:5173>。

### 生产 Web

```powershell
pnpm build
pnpm start
```

### Windows 桌面

```powershell
pnpm desktop:dev
pnpm build
pnpm desktop
pnpm dist:win
```

安装包输出：

```text
release/YanGou-Setup-0.3.1.exe
```

### 测试

```powershell
pnpm test
pnpm build
```

视觉验收：

```powershell
pnpm dev
# 另一个终端
pnpm test:visual
```

视觉脚本当前硬编码 Chrome 路径：

```text
C:\Program Files\Google\Chrome\Application\chrome.exe
```

其他机器应改 `scripts/visual-check.mjs` 或设置/支持 `CHROME_PATH`。[当前脚本未读取该变量，待改进]

### Android

```powershell
pnpm android:sync
pnpm android:open
```

当前机器未检测到 Android SDK，因此以上命令只能同步工程，不能保证 APK 构建。

### 环境变量

| 变量 | 是否使用 | 说明 |
| --- | --- | --- |
| `PORT` | 是 | Web/生产服务端口 |
| `OPENAI_API_KEY` | 是 | OpenAI 服务端兜底密钥 |
| `ANTHROPIC_API_KEY` | 是 | Anthropic 密钥 |
| `GEMINI_API_KEY` | 是 | Gemini 密钥 |
| `DEEPSEEK_API_KEY` | 是 | DeepSeek 密钥 |
| `MOONSHOT_API_KEY` | 是 | Kimi/Moonshot |
| `DASHSCOPE_API_KEY` | 是 | 通义千问 |
| `ZHIPU_API_KEY` | 是 | GLM |
| `SILICONFLOW_API_KEY` | 是 | 硅基流动 |
| `DRAGONAPI_API_KEY` | 是 | DragonAPI / New API |
| `VITE_YANGOU_API_BASE_URL` | 是 | PWA/Capacitor 远端 API 根地址 |
| `VITE_BASE_PATH` | 是 | Pages 子路径构建 |
| `OPENAI_BASE_URL` | 否 | 仍出现在 `.env.example`，但代码未读取 |
| `OPENAI_MODEL` | 否 | 仍出现在 `.env.example`，但代码未读取 |

### 部署方式

- 推送 `main`：运行 CI、CodeQL，并部署 PWA 到 GitHub Pages。
- 推送匹配 `package.json` 版本的 `vX.Y.Z` 标签：Windows Runner 构建 NSIS 并发布 GitHub Release。
- Release 上传 `.exe` 和 `release-metadata.json`，并由中文 CHANGELOG 生成 `release-notes.md`。
- 当前自动更新检查通过 GitHub API 完成，不依赖 `latest.yml`。
- GitHub Pages 偶发 artifact 查询瞬态失败时，可在 Actions 中重跑失败 Job。

### 常见启动错误

| 错误 | 常见原因 | 处理 |
| --- | --- | --- |
| `pnpm` 找不到 | Node/Corepack 环境不完整 | 使用 Node 22.12+ 并安装 pnpm 11 |
| Electron 二进制下载失败 | 网络无法访问官方下载 | 设置 `ELECTRON_MIRROR` |
| `spawn EPERM` | sandbox 或权限限制阻止子进程 | 在允许 GUI/子进程的环境中运行 |
| Windows 打包 `elevate.exe` 复制失败 | 系统临时目录与构建缓存跨卷 | 将 `TEMP`、`TMP`、`ELECTRON_BUILDER_CACHE` 指向同一驱动器 |
| `preload` 不存在 | 误把 preload 放在 BrowserWindow 顶层 | 必须放在 `webPreferences.preload` |
| Android 无法构建 | 未安装 Android SDK/JDK 或 Gradle 环境 | 安装 Android Studio、SDK 36，再运行 `android:sync` |

## 7. 核心架构与数据流

### 模块关系

```text
React UI (src/App.jsx)
  ├─ 本地编译：src/lib/compiler.js
  ├─ 内容编译：src/lib/content-compiler.js
  ├─ 场景注册表：src/data/scenes.js
  ├─ 平台桥：src/lib/platform.js
  ├─ 数据适配：src/lib/user-data.js
  ├─ Electron IPC：preload.cjs → main.mjs → data-store.mjs / update-manager.mjs
  └─ HTTP：POST /api/generate, POST /api/test
                     ↓
              Express server/app.mjs
                     ↓
          server/model-adapters.mjs
                     ↓
        第三方模型或 OpenAI-compatible 中转站
```

### 编译请求数据流

1. 用户通过功能抽屉选择开发任务或内容创作；开发模式调用 `compileLocally()`，内容模式调用 `compileContentLocally()`。
2. 本地结果立即渲染，不等待网络。
3. 如果选择本地编译器：写入历史，流程结束。
4. 如果选择模型：发送原始需求、场景/格式、目标工具、澄清答案、本地草稿和 Provider 配置。
5. `server/app.mjs` 根据 `compileKind` 选择开发或内容系统提示词，再调用 `callProvider()`。
6. 模型成功：`mergeAiResult()` 用有效 AI 字段覆盖本地字段。
7. 模型失败：保留本地结果，并显示错误 Toast。
8. 历史按用户设置保留最近 20/50/100/200 条；桌面写入 `userData/data/history.json`。

### 模型协议选择

- `openai-responses`：优先 Responses；仅在 404/405 时回退 Chat Completions。
- `openai-chat`：只使用 Chat Completions。
- `openai-auto`：优先 Chat Completions；仅在 404/405 时回退 Responses。
- `anthropic`：Messages API。
- `gemini`：Generate Content API。
- `local`：不调用网络。

### 更新数据流

1. 打包 Windows 启动并加载应用信息后，调用 preload 的 `checkForUpdates(false)`。
2. 主进程访问 GitHub `/releases/latest`。
3. 非手动检查读取 `%APPDATA%` 对应 `userData/update-check.json`；缓存必须同时匹配 schema 与当前应用版本，TTL 为 6 小时。
4. 版本统一规范化为不带 `v` 前缀后再比较，前端只补一次 `v`。
5. 版本更高时弹出更新询问窗口，展示中文改动说明、安装包大小和存储变化。
6. “查看更新”只允许打开项目官方 Release URL。

### 关键设计决策

- **本地优先**：网络、模型额度或中转站失败时，用户仍有完整输出。
- **本地回环服务**：Electron 仍复用 Express，避免维护第二套模型代理逻辑。
- **随机端口**：桌面版不占用固定端口，并只绑定 `127.0.0.1`。
- **桌面数据文件持久化**：设置和历史不再依赖随机端口对应的 localStorage origin。
- **内容与开发共享结果结构**：复用评分、追问、规格和验收面板，只按场景替换编译规则。
- **手动下载更新**：降低未签名 EXE 被静默安装的风险。
- **PWA + Capacitor 分阶段**：先交付可在 Android 安装的 PWA，再实现原生 API 与 APK。

## 8. 数据模型与接口

### 本地编译结果 `CompilationResult`

```js
{
  mode: "local" | "ai",
  compileKind?: "code" | "content",
  categoryLabel?: string,
  provider: string,
  model: string,
  title: string,
  summary: string,
  prompt: string,
  concisePrompt: string,
  stagedPrompt: string,
  checklist: string[],
  spec: Array<{ title: string, items: string[] }>,
  risks: Array<{ level: "high" | "medium" | "low", text: string }>,
  questions: Array<{
    id: string,
    question: string,
    reason: string,
    options: string[]
  }>,
  dimensions: Array<{ key: string, label: string, value: number }>,
  score: number,
  requirement: object
}
```

### `requirement` 主要字段

```js
{
  idea,
  taskType,        // new | modify | bug | feature | redesign
  projectType,     // miniapp | mobile | web | dashboard | landing | service | game | extension | unknown
  targetTool,      // codex | claude-code | cursor | lovable
  features: [],
  techStack: [],
  style: [],
  audience,
  storage,
  answerLines: [],
  questions: [],
  risks: [],
  dimensions: [],
  score
}
```

内容创作结果额外使用：

```js
{
  compileKind: "content",
  categoryLabel: "商务写作" | "数据分析" | "营销内容",
  requirement: {
    contentDomain,
    artifact,   // text | ppt | word | excel | pdf | image
    scene,
    targetTool,
    audience,
    answerLines
  }
}
```

### Provider 配置

```js
{
  providerId: "local" | "openai" | "dragonapi" | "anthropic" | ...,
  kind: "local" | "openai-auto" | "openai-chat" | "openai-responses" | "anthropic" | "gemini",
  baseUrl: string,
  model: string,
  apiKey: string,
  persistApiKey?: boolean
}
```

### 浏览器 localStorage 与本地文件

| Key | 内容 |
| --- | --- |
| `yangou.provider.id.v1` | 当前 Provider ID |
| `yangou.provider.configs.v1` | 所有 Provider 配置；仅在 `persistApiKey=true` 时保留 Key |
| `yangou.history.v1` | Web/PWA 历史兼容键，也用于首次桌面迁移 |
| `yangou.updates.auto.v1` | 是否启动自动检查更新 |
| `yangou.user.settings.v1` | Web/PWA 的用户设置、外观和功能选择 |

Electron 使用：

- `userData/data/settings.json`：Provider、主题、字号、历史设置、功能选择。
- `userData/data/history.json`：历史记录与用户上限。
- `userData/data/*.bak`：最近一次写入的备份。
- `userData/data/wallpaper.*`：自定义壁纸；壁纸上限 12 MB。

### 历史记录

```js
{
  id,
  idea,
  taskType,
  targetTool,
  creationMode,
  contentScene,
  artifactType,
  contentTarget,
  answers,
  result,
  createdAt
}
```

### 数据库

当前无数据库、无服务端持久化。Web/PWA 使用 localStorage 与 IndexedDB；Electron 使用 `userData` 下的 JSON 文件和壁纸文件。

### HTTP API

#### `GET /api/health`

响应：

```json
{
  "ok": true,
  "desktop": true,
  "time": "ISO-8601",
  "serverKeys": {
    "openai": false,
    "anthropic": false,
    "gemini": false
  }
}
```

注意：当前 `desktop: true` 是硬编码，Web 部署时也会返回 `true`。

#### `POST /api/generate`

请求：

```json
{
  "idea": "string",
  "compileKind": "code|content",
  "taskType": "auto|new|modify|bug|feature|redesign",
  "targetTool": "codex|claude-code|cursor|lovable|general|chatgpt|office-copilot|...",
  "contentDomain": "business-writing|data-analysis|marketing",
  "contentScene": "string",
  "contentArtifact": "text|ppt|word|excel|pdf|image",
  "answers": {},
  "localDraft": {},
  "provider": {}
}
```

成功响应：

```json
{
  "result": {},
  "latency": 1234,
  "provider": "openai",
  "model": "gpt-4.1-mini",
  "endpoint": "https://...",
  "protocolUsed": "responses|chat|anthropic|gemini",
  "fallback": false
}
```

失败返回 HTTP 400 或 502，Body 为 `{ "error": "..." }`。

#### `POST /api/test`

请求：`{ "provider": ProviderConfig }`

OpenAI-compatible 服务优先调用 `${base}/models`，不消耗生成额度：

```json
{
  "result": { "models": ["model-a", "model-b"] },
  "latency": 300,
  "endpoint": "https://.../models",
  "requestEndpoint": "https://.../chat/completions",
  "protocolUsed": "chat",
  "correctedBaseUrl": ""
}
```

非 OpenAI-compatible Provider 当前执行最小生成请求。

### 鉴权

- 本地 Express API 没有用户登录或 Token 鉴权。
- Electron 只绑定随机 `127.0.0.1` 端口。
- 模型 API Key 由渲染层传给本地 API，或使用服务端环境变量兜底。
- OpenAI-compatible 使用 `Authorization: Bearer <key>`。
- Anthropic 使用 `x-api-key` 和 `anthropic-version`。
- Gemini 使用查询参数 `key`。

## 9. 已完成功能清单

| 功能 | 文件/模块 | 验证方式 |
| --- | --- | --- |
| 自然语言本地编译 | `src/lib/compiler.js` | `tests/compiler.test.mjs` |
| 任务/产品/技术/视觉识别 | `compiler.js` 规则表 | 单元测试 + 手工输入 |
| 六维评分与追问 | `scoreRequirement`, `buildQuestions` | 单元测试、实时 UI |
| 执行/分步/精简提示词 | `buildPrompt`, `buildStagedPrompt` | 单元测试、视觉测试 |
| 需求规格与验收清单 | `buildSpecSections`, `buildChecklist` | 结果页视觉测试 |
| 商务/数据/营销内容编译 | `src/lib/content-compiler.js` | `tests/content-compiler.test.mjs` |
| 六类内容产出格式 | `src/data/scenes.js`, `content-compiler.js` | 单测 + 商务 PPT 视觉验收 |
| 功能抽屉 | `App.jsx` `FunctionDrawer` | `test:visual` |
| 模型失败回退本地 | `mergeAiResult`, `handleCompile` | `tests/compiler.test.mjs` |
| OpenAI Responses | `requestOpenAiResponses` | Adapter 测试 |
| OpenAI-compatible Chat | `requestOpenAiChat` | Adapter 测试 |
| Anthropic / Gemini | `requestAnthropic`, `requestGemini` | Adapter 测试 |
| DragonAPI / New API | `providers.js`, `provider-endpoints.mjs` | URL 与 `/models` 模拟测试 |
| Base URL 归一化 | `shared/provider-endpoints.mjs` | `provider-endpoints.test.mjs` |
| 200 HTML 误判防护 | `readJsonResponse` | Adapter 测试 |
| 协议回退 | `callProvider` | Adapter 测试 |
| Windows 更新检查 | `update-manager.mjs`, `preload.cjs` | Electron Smoke、缓存隔离和 UI Mock |
| 中文 Release Notes | `scripts/release-notes.mjs`, `release.yml` | `release-notes.test.mjs`、GitHub Release 实际验收 |
| 设置/历史持久化 | `data-store.mjs`, `user-data.js` | `data-store.test.mjs`、Electron Smoke |
| 个性化与壁纸 | `App.jsx`, `styles.css`, `user-data.js` | Playwright 日夜/字号/透明度/壁纸验收 |
| 按钮交互动效 | `App.jsx` ripple + `styles.css` | `test:visual` 检查 ripple |
| PWA | `manifest.webmanifest`, `sw.js` | Pages 在线验收、Service Worker ready |
| Capacitor 工程 | `android/`, `capacitor.config.json` | `cap sync android` |
| GitHub CI/CD | `.github/workflows/*` | GitHub Actions 实际运行 |

## 10. 待办事项与下一步

### P0

1. **审阅并发布 v0.3.2**
   - 方案 B“专业工具风”已实现：保留“原野绿”，新增架构蓝图、终端墨绿、工业赤铜、钛银冷蓝。
   - 四套新主题壁纸均通过即梦生成，原图保留在忽略目录 `artifacts/theme-wallpapers-originals/`，产品资产使用裁切后的 WebP。
   - 已完成五主题的白天/夜晚、桌面/移动、Tooltip 焦点和触摸入口验收。
   - 发布前仍需人工审阅主题视觉，再执行版本提交和标准 Release 流程。

2. **重新核对开放 Dependabot PR**
   - 依赖 PR 会随时间变化，接手时用 GitHub API/网页重新确认，不直接沿用旧编号。
   - 合并后至少运行 `pnpm install --frozen-lockfile`、`pnpm test`、`pnpm build`、`pnpm desktop:smoke`、`pnpm dist:win`。

3. **明确公开 PWA 的模型后端**
   - 如果公开 PWA 需要 AI 模式，部署 `server/` 到公网服务，并增加 CORS、认证、限流和滥用防护。
   - 构建 Pages 时设置 `VITE_YANGOU_API_BASE_URL`。
   - 如果不部署后端，应在 UI 中明确“公开 PWA 仅支持本地编译”。

4. **Android 原生模型连接**
   - 选择方案：Capacitor 原生直连用户 Provider，或连接自有代理。
   - 实现 API Key 的 Android Keystore 安全存储。
   - 增加 Android 网络/错误/权限测试。

### P1

1. **Android APK 构建与签名**
   - 安装 Android SDK 36。
   - 创建 release keystore，配置 Gradle signing。
   - 在真机完成安装、离线、复制、分享和网络切换测试。
   - 决定发布到 Google Play 还是 GitHub Release。

2. **Windows 代码签名**
   - 配置代码签名证书与 CI Secret。
   - 完成签名后，再评估 `electron-updater` 静默下载/安装。
   - 当前不要直接把未签名 EXE 自动安装到用户设备。

3. **修复“记住密钥”交互**
   - 当前 `persistApiKey` 主要在“测试连接”时写入。
   - 用户只勾选“记住密钥”但不测试连接时，行为可能与预期不一致。
   - 建议在关闭设置或显式“保存”时应用持久化选择。

### P2

1. 拆分 `src/App.jsx` 为 `Composer`、`Inspector`、`OutputPanel`、`SettingsDrawer`、`HistoryDrawer`。
2. 引入 TypeScript 或至少为共享数据结构增加 JSDoc/运行时校验。
3. 将 Service Worker `CACHE_NAME` 改为构建时版本注入，降低忘记更新缓存名的风险。
4. 为 `/api/health` 返回真实 `desktop` 状态，而不是硬编码。
5. 让 `scripts/visual-check.mjs` 支持 `CHROME_PATH`。
6. 增加真实 Provider 集成测试；测试密钥只放 CI Secrets，不进入仓库。

## 11. 已知问题、坑与注意事项

### 已知 Bug/不一致

- `/api/health` 中 `desktop: true` 为硬编码，Web 环境返回值不准确。
- `.env.example` 中的 `OPENAI_BASE_URL`、`OPENAI_MODEL` 当前未被代码读取。
- “记住密钥”只有在测试连接流程中才写入 `persistApiKey`，UI 体验需要复核。
- 公开 GitHub Pages 没有 `/api` 后端；配置模型后请求可能失败。
- `server/app.mjs` 没有 CORS 中间件；跨域 PWA 调用自有后端前必须补上。
- `public/sw.js` 缓存名目前仍需每个版本手动更新，建议后续构建时注入。
- Update Manager 使用 GitHub “latest release”，不会自动选择预发布版本。
- v0.3.2 已替换旧版海盐蓝、陶土橙、石墨灰主题；旧设置会自动迁移到最接近的新主题。
- Web/PWA 历史仍受浏览器站点数据清理影响；桌面版已使用本地文件降低版本更新丢失风险。

### 临时方案

- 无密钥时使用 `local` Provider，完整功能可离线演示。
- 模型失败时继续使用本地草稿并显示错误。
- 更新询问只打开 Release，不做自动安装。
- Release Notes 目前由 CHANGELOG 自动生成，不从 PR 自动汇总。
- Android 目前通过 PWA 提供移动端可用性。

### 不要轻易改动的部分

- **Electron 安全边界**：`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`。
- **preload 位置**：必须在 `webPreferences.preload`，否则 `window.yangouDesktop` 不会出现。
- **本地服务只绑定 `127.0.0.1`**。
- **Proxy URL 规范化逻辑**：`shared/provider-endpoints.mjs` 已被前后端共同使用。
- **模型失败回退本地结果**：不能为了简化流程去掉。
- **OpenAI-compatible 200 HTML 检查**：否则中转站错误页面会被误判成功。
- **Express 5 SPA 回退**：当前使用 `app.get(/.*/)` + `sendFile(..., { root })`，不要恢复 Express 4 的 `app.get("*")`。

### 容易踩坑的配置

- Windows 打包时系统临时目录和 electron-builder 缓存跨卷可能复制失败；将两者放在同一驱动器。
- Electron 镜像、builder binaries 镜像可能需要单独设置。
- GitHub Pages 构建必须设置 `VITE_BASE_PATH=/vibe-prompt-compiler/`。
- GitHub Pages 必须在仓库 Settings 中启用 Actions 部署源。
- 视觉脚本要求本机 Chrome 安装在硬编码路径。
- 当前 Android 工程需要 SDK 36；没有 SDK 时 `android:open` 不代表可构建。
- 如果修改 Service Worker 缓存逻辑，要验证 Electron 本身不注册 SW；代码已用 `window.yangouDesktop` 排除桌面。

## 12. 关键决策记录

| 决策 | 原因 | 替代方案 | 影响 |
| --- | --- | --- | --- |
| 本地优先、AI 增强 | 无密钥可用，网络失败不空转 | 纯云端 | 编译规则需要持续维护 |
| Electron + 本地 Express | 复用现有 Node 模型适配器 | Tauri + 重写后端 | Electron 包体较大 |
| 随机回环端口 | 避免固定端口冲突，降低局域网暴露 | 直接 `file://` | 需要本地服务生命周期管理 |
| 不做未签名自动安装 | 降低供应链风险 | electron-updater 全自动 | 用户需手动下载更新 |
| Shared URL normalization | 修复中转站输入差异 | 要求用户手填完整端点 | 增加共享模块 |
| OpenAI-compatible 默认 Auto 优先 Chat | 多数中转站 Chat 兼容性更广 | 默认 Responses | 少数模型仍回退 |
| PWA + Capacitor 分阶段 | 最快交付 Android 可用形态 | 直接 React Native 重写 | v0.2.0 原生模型能力有限 |
| 开发+三类内容创作 | 覆盖高频办公与开发需求 | 只做代码提示词 | 编译器和测试面扩大 |
| 功能抽屉集中选择 | 减少首页平铺控件和视觉噪音 | 完整按钮行 | 首次使用需要打开抽屉 |
| 桌面 JSON 文件存设置/历史 | 避免随机回环端口导致 localStorage origin 丢失 | IndexedDB/SQLite | 需要原子写入和备份 |
| Web/PWA 使用 localStorage + IndexedDB | 无后端即可交付 | 统一服务端账号 | 仍受浏览器数据清理影响 |
| Release Notes 来自中文 CHANGELOG | 内容可控且可审阅 | GitHub 自动摘要 | 发布前必须维护 CHANGELOG |
| GitHub Release 作为分发源 | 公开、自动化 | 自有 CDN | 依赖 GitHub 可访问性 |

## 13. 测试与验收

### 已覆盖测试

当前 `pnpm test` 共 33 项，全部通过：

- 本地需求编译、功能识别、评分和追问上限。
- 现有 React 后台功能扩展。
- Bug 模式复现、根因、回归验证。
- AI 异常数据回退本地。
- 商务写作 PPT、数据分析 Excel、营销图像提示词。
- 内容产出格式自动识别。
- 设置/历史文件跨启动读取、损坏备份恢复和历史上限。
- 更新缓存按应用版本隔离、`vv` 前缀规范化和存储估算。
- 中文 Release Notes 提取、英文标题本地化和 Markdown 清理。
- OpenAI Responses、Chat、Anthropic、Gemini Adapter。
- OpenAI-compatible `/models` 探测。
- Chat → Responses 协议回退。
- 200 HTML 误判防护。
- DragonAPI 首页 `/v1` 归一化。
- 完整端点反推 Base URL。
- 生产服务首页、SPA 回退、CSP、参数校验。
- 更新版本比较和 Release 说明清理。

最近一次 0.3.1 本地验证（2026-11-23 至 2026-11-25）：

```text
pnpm test  -> 33 passed
pnpm build -> success
Vite       -> 1942 modules transformed
```

v0.3.1 发布验收：

- Windows 打包后 Electron Smoke 退出码 0。
- 公开 PWA 页面、Manifest、Service Worker、图标均返回 200。
- 桌面 1440 与移动端 390 视口无页面级横向溢出。
- 功能抽屉、商务写作 PPT、日夜模式、个性化和更新弹窗通过 Playwright。
- Release 中文说明、安装包和 metadata 已实际核验。
- CI、CodeQL、Windows Release 成功；Pages 首次瞬态失败，重跑后成功。

### 缺失测试

- 没有 React 组件级测试或快照测试。
- 没有完整 PWA 离线切换自动化。
- 没有版本 A → B 的真实更新安装测试。
- 没有 Android Gradle 构建、Instrumentation 或真机测试。
- 没有所有 Provider 的真实 Key 集成测试。
- 没有跨平台 macOS/Linux 桌面测试。
- 没有本地 API 并发、超时和大请求压力测试。

### 手动验收步骤

1. `pnpm install && pnpm dev`。
2. 保持“开发任务”，输入“做一个记录喝水的小程序”，确认实时评分和最多 3 个追问。
3. 点击“编译提示词”，确认执行、分步、精简、规格、验收内容可切换。
4. 打开功能抽屉，切换“商务写作 / PPT”，确认逐页结构和中文提示词生成。
5. 切换数据分析 Excel、营销内容图像提示词，确认格式专属字段。
6. 在本地模式完成一次编译，刷新或重启桌面版，确认历史仍在。
7. 在“设置 → 模型”中测试一个真实 Provider：
   - Base URL 规范预览正确；
   - `/models` 成功；
   - 选择模型后生成成功。
8. 使用错误 Key 或错误 Base URL，确认错误明确且本地结果保留。
9. 在“设置 → 数据”测试历史上限、关闭新增、导出导入和清空确认。
10. 在“设置 → 更新”手动检查，确认当前版本、`v` 前缀和中文说明正确。
11. `pnpm desktop:smoke`。
12. `pnpm dist:win` 并启动 `release/win-unpacked/言构.exe --smoke-test`。
13. 打开 Pages URL，确认 Service Worker 注册和 Android 安装提示。

## 14. 给下一位 AI/开发者的上下文包

### 接手时先读

建议顺序：

1. `HANDOFF.md`
2. `README.md`
3. `package.json`
4. `src/lib/compiler.js`
5. `src/lib/content-compiler.js` + `src/data/scenes.js`
6. `src/App.jsx`
7. `electron/data-store.mjs` + `src/lib/user-data.js`
8. `server/app.mjs` + `server/model-adapters.mjs`
9. `shared/provider-endpoints.mjs` + `shared/update-utils.mjs`
10. `electron/main.mjs` + `preload.cjs` + `update-manager.mjs`
11. `.github/workflows/*`

### 当前最应该做什么

v0.3.2 的方案 B“专业工具风”已落地并通过本地验证：

- 原野绿保留为默认主题。
- 新增架构蓝图、终端墨绿、工业赤铜、钛银冷蓝四套专业主题。
- 四套主题使用即梦生成的专用壁纸，并纳入 PWA 离线缓存。
- 次要设置说明改为 Tooltip，支持鼠标悬停与键盘聚焦。

下一步是人工审阅最新视觉截图，确认后完成提交与 Release；之后处理依赖 PR、公开 PWA 模型后端、Android Keystore/签名 APK。

### 不要重复做什么

- 不要重新实现已存在的本地编译器。
- 不要重新引入被合并掉的重复评分/追问面板。
- 不要把 Electron preload 放到 BrowserWindow 顶层。
- 不要恢复 Express 4 的 `app.get("*")`。
- 不要在未签名状态下启用 Windows 静默自动安装。
- 不要假设 Android SDK 已安装或 APK 已验证。
- 不要声称所有中转站或模型协议都已用真实密钥通过。
- 不要把“生成提示词”描述成已直接生成办公文件或图片。
- 不要在功能抽屉之外重新平铺整套功能按钮。

### 推荐提问模板

```text
请先阅读 HANDOFF.md、README.md、src/lib/compiler.js、
src/lib/content-compiler.js、src/data/scenes.js、src/App.jsx、
electron/data-store.mjs、server/app.mjs、shared/update-utils.mjs 和 electron/main.mjs。

当前目标是：<具体目标>。
只修改与目标相关的文件；先说明现有数据流和风险，再实现。
完成后运行 pnpm test、pnpm build，并在涉及 UI 时运行 pnpm test:visual；
涉及 Electron 时运行 pnpm desktop:smoke；涉及打包时运行 pnpm dist:win。
不要提交 API Key、不要降低 Electron 沙箱安全设置、不要破坏本地回退。
```

## 15. 术语表与缩写

| 术语 | 含义 |
| --- | --- |
| 言构 / YanGou | 本项目名称 |
| Vibe Coding | 用自然语言驱动 AI 编程工具完成开发 |
| 本地编译器 | 不依赖模型的规则/模板需求分析模块 |
| 内容编译器 | 生成商务写作、数据分析、营销内容提示词的本地模块 |
| 功能抽屉 | 集中选择工作类型、场景、产出格式与目标工具的面板 |
| Release Notes | GitHub Release 页面及更新弹窗展示的版本说明 |
| Tooltip | 鼠标悬停、键盘聚焦或触摸时显示的补充说明 |
| Provider | 模型服务配置，如 OpenAI、DragonAPI、Ollama |
| Base URL | 模型 API 根地址，如 `https://newapi.dragon3api.com/v1` |
| Responses | OpenAI Responses API |
| Chat Completions | OpenAI-compatible 聊天补全 API |
| Auto 协议 | 优先 Chat，路径不存在时回退 Responses |
| PWA | 可安装、可缓存的渐进式 Web 应用 |
| Capacitor | 将 Web 应用封装为 Android/iOS 原生的框架 |
| IPC | Electron 主进程与渲染进程通信 |
| preload | 在隔离上下文中向渲染层暴露受限 API 的脚本 |
| NSIS | Windows 安装器格式 |
| Keystore | Android 安全存储/签名密钥体系 |
| CodeQL | GitHub 代码安全分析 |
| Dependabot | GitHub 自动依赖更新服务 |

## 16. 待确认问题

1. 公开 GitHub Pages PWA 是否必须支持完整 AI 模型模式？若必须，托管后端计划部署在哪里？
2. 是否已有 Windows 代码签名证书？计划何时启用？
3. Android 正式 APK 是发布到 Google Play，还是仅通过 GitHub 分发？
4. 是否有真实可用的 DragonAPI Key 和模型 ID 可用于最终端到端验收？当前仅验证了无密钥 401、URL 规范和模拟测试。
5. 目标 Windows 版本是否仅支持 Windows 10/11 x64？
6. 用户历史是否需要跨设备同步？当前 Web 用本地存储，桌面用用户数据文件。
7. 是否需要支持预发布 Release、内测通道或灰度更新？
8. 当前项目许可证使用 MIT，版权主体写为 “YanGou Contributors”；是否需要改为个人或公司实体？
9. 是否需要把公开 PWA 的模型请求改为“用户设备直连”或“统一服务端代理”？
10. 已选择 v0.3.2 方案 B“专业工具风”；是否需要在发布前继续调整四套主题名称或壁纸强度？
11. Dependabot 当前开放 PR 需要重新联网核对；是否全部接受或固定某些核心版本？

---

## 上下文压缩摘要

言构 v0.3.2 已在本地完成“专业工具风”主题升级。保留“原野绿”，新增架构蓝图、终端墨绿、工业赤铜、钛银冷蓝，四套主题各配一张即梦生成的 WebP 壁纸并缓存到 PWA。次要说明改为可悬停、可聚焦的 Tooltip。核心仍是本地优先提示词编译器，提供开发任务、商务写作、数据分析和营销内容能力。当前 `pnpm test` 33 项通过，构建与 Playwright 主题验收通过，Android 工程已同步；等待审阅、提交和发布。

## 17. v0.2.1 第一步增量（2026-11-22）

当前源码版本已提升到 `0.2.1`。已完成“新版本检测板块”，尚未开始第二步提示词场景扩展。

### 已实现

- Windows 桌面版进入应用后默认自动检测更新，可在“模型 → 应用更新”关闭或重新开启。
- 发现新版本时弹出询问窗口，展示当前/最新版本、Release 改动说明和发布日期。
- 弹窗展示更新前安装体积、更新后预计体积、变化量、安装包大小；缺少发布元数据时明确标为保守估算。
- 自动或手动检测失败均显示错误弹窗，不再静默失败。
- Release Workflow 生成并上传 `release-metadata.json`，提供构建时精确的 `installedBytes`。
- “前往官方下载”仍只打开项目官方 Release，不静默安装未签名包。

### 本步验证

- `pnpm test`：22/22 通过。
- `pnpm build`：成功。
- `pnpm test:visual`：自动弹窗、关闭自动检测、手动检查、失败弹窗、桌面/移动端溢出均通过，控制台无错误。
- `pnpm desktop:smoke`：`desktopBridge.available=true`，版本为 `0.2.1`。
- `pnpm android:sync`：成功，Android `versionCode=3`、`versionName=0.2.1`。
- `pnpm dist:win`：生成 `release/YanGou-Setup-0.2.1.exe`。
- 打包后 `release/win-unpacked/言构.exe --smoke-test` 退出码为 0。

### 已知验证缺口

- 当前 GitHub 最新正式 Release 仍是 `v0.2.0`，因此尚未用线上更高版本完成真实更新发现；弹窗和存储估算使用模拟 Release 测试。
- v0.2.1 发布后，后续版本才具备线上的精确安装体积元数据。
- Windows 安装包仍未签名，不能把“前往官方下载”描述为自动安装或静默更新。

### 第二步候选场景

用户已指定下一步先支持办公场景 PPT、PDF、Word、Excel，再支持文本和图片提示词。除此之外，建议按以下顺序评估：

1. 商务写作：邮件、会议纪要、项目周报、需求文档、SOP、方案/报告。
2. 数据表达：表格清洗、公式生成、图表建议、数据分析结论、仪表盘说明。
3. 营销内容：社媒文案、广告脚本、落地页文案、品牌口吻改写。
4. 图像创作：文生图、参考图改写、商品图、海报、信息图、UI 视觉稿。
5. 多媒体：视频脚本、分镜、配音稿、字幕与封面文案。
6. 教育培训：课程大纲、教案、练习题、讲解稿与学习计划。

第二步应先抽象统一的“输出类型 + 办公文件格式 + 视觉/文本媒介”数据模型，再扩展现有编译器，避免为每种格式复制评分、追问和输出面板。

## 18. v0.2.2 增量（2026-11-23）

当前源码版本为 `0.2.2`，已完成全局设置、个性化、本地数据持久化与首页下划线修复。

- 设置抽屉整合为“模型 / 个性化 / 数据 / 更新”四个分区。
- 字号采用仅文字缩放，提供小、标准、大、特大四档。
- 输入框背景透明度、四套主题、跟随系统/白天/夜晚模式与自定义壁纸已接入。
- Electron 使用 `userData/data/settings.json` 和 `history.json` 保存设置与历史，支持备份恢复。
- 历史默认保存 100 条，可选择 20/50/100/200 条上限，并可关闭新增、单条删除、全部删除及 JSON 导出导入。
- 自定义壁纸由系统文件选择器导入，支持 PNG/JPG/WebP，限制 12 MB。
- 首页黄绿色荧光块已下移并缩薄，避免覆盖文字底部笔画。

验证状态：

- `pnpm test`：25/25 通过。
- `pnpm build`：成功。
- `pnpm test:visual`：四分区设置、文字缩放、透明度、夜晚模式、壁纸、导出导入和移动端布局通过。
- `pnpm desktop:smoke`：本地数据设置/历史 IPC 往返成功。

尚待发布前完成：Windows 打包与打包后 Smoke、Android 同步，以及 `v0.2.2` 的 Git 提交、标签和 GitHub Release。

## 19. v0.3.0 增量（2026-11-23）

当前源码版本为 `0.3.0`，已按三方向内容创作方案完成本地与模型提示词链路。

- 保留“开发任务”，新增商务写作、数据分析、营销内容三种内容创作方向。
- 支持自动、通用文本、PPT、Word、Excel、PDF、图像提示词七种格式选择。
- 输入框下方不再平铺任务/工具按钮，改为单一功能摘要入口和功能抽屉。
- 功能抽屉集中管理工作类型、具体场景、产出格式、目标 AI 或办公工具。
- 内容编译器提供场景化追问、结构骨架、风险、验收清单和模型增强提示词。
- 历史记录、设置持久化与 JSON 导出导入会保留创作场景、格式和目标工具。
- 图像精简提示词保留视觉风格、比例、正向和负面提示要求。

验证结果：

- `pnpm test`：29/29 通过。
- `pnpm build`：成功。
- `pnpm test:visual`：功能抽屉、商务写作 PPT、开发任务、设置、移动端与控制台检查通过。
- `pnpm start`：`/`、`/api/health`、`/history/example` 均返回 200，空内容请求返回 400。
- `pnpm desktop:smoke`：桥接与本地数据往返成功，版本为 `0.3.0`。
- `pnpm android:sync`：成功，Android `versionCode=5`、`versionName=0.3.0`。
- `pnpm dist:win`：生成 `release/YanGou-Setup-0.3.0.exe`，打包后 Smoke 退出码 0。

当前版本边界：生成提示词与结构骨架，不直接输出 PPTX、DOCX、XLSX、PDF 或图片文件。

## 20. v0.3.1 更新检查修复（2026-11-23）

当前源码版本为 `0.3.1`，修复更新检查的版本误判和中文说明问题。

- 更新缓存增加当前应用版本匹配条件，旧版本缓存不会再被新版本复用。
- 缓存 schema 提升到 3，旧缓存自动失效。
- 当前版本和 Release 标签统一规范化为不带 `v` 的版本值，界面只补一次前缀。
- `vv0.3.0` 由标签自带 `v` 和界面再次添加 `v` 共同造成，现已在数据层消除。
- Release Workflow 从 `CHANGELOG.md` 当前版本章节生成 `release-notes.md`。
- `gh release create` 改为 `--notes-file`，不再使用 GitHub 自动英文摘要。
- 更新弹窗展示前会移除 Markdown 标题、链接和粗体标记，保留中文与列表层级。

验证结果：

- `pnpm test`：33/33 通过。
- `pnpm build`：成功。
- `pnpm test:visual`：更新弹窗显示 `v0.3.1 → v0.3.2`，无 `vv`，中文说明和列表正常。
- `pnpm desktop:smoke`：版本为 `0.3.1`。
- `pnpm android:sync`：成功，Android `versionCode=6`、`versionName=0.3.1`。
- `pnpm dist:win`：生成 `release/YanGou-Setup-0.3.1.exe`，打包后 Smoke 退出码 0。
- 打包更新检查：`currentVersion=0.3.1`、`latestVersion=0.3.0`，状态正确为已是最新。

## 21. v0.3.2 专业工具主题（2026-12-01）

当前源码版本为 `0.3.2`，已完成方案 B“专业工具风”的本地实现，尚未提交或发布。

### 已实现

- 保留“原野绿”，新增“架构蓝图、终端墨绿、工业赤铜、钛银冷蓝”四套主题。
- 四套主题均接入独立背景壁纸；即梦生成原图位于 `artifacts/theme-wallpapers-originals/`，产品资产压缩为 `public/theme-wallpapers/*.webp`。
- 主题同时覆盖白天与夜晚配色，并自动适配 GitHub Pages 的 `BASE_URL`。
- 旧版 `ocean`、`clay`、`graphite` 主题分别迁移到架构蓝图、工业赤铜和钛银冷蓝。
- 次要设置说明改为 Tooltip，支持悬停、键盘聚焦和触摸聚焦。
- Service Worker 缓存升级为 `yangou-v0.3.2`，首次安装即缓存四张主题壁纸。
- Android `versionCode=7`、`versionName=0.3.2`，Capacitor Web 资产已同步。

### 验证

- `pnpm test`：33/33 通过。
- `pnpm build`：成功，Vite 转换 1942 个模块。
- `pnpm test:visual`：五主题 × 日夜桌面视图、五主题移动端、Tooltip 聚焦、自定义壁纸与既有流程全部通过；桌面/移动端横向溢出为 0，控制台错误为空。
- `pnpm android:sync`：成功。
- 主题截图位于忽略目录 `artifacts/screenshots/`。

## 22. v0.3.3 桌面功能、更新检查与依赖安全（2026-12-07）

当前源码版本为 `0.3.3`，已完成本地实现与打包验证，尚未提交或发布。

### 已实现

- Windows 桌面版新增窗口始终置顶按钮，通过受限 preload IPC 读取和切换状态。
- 删除全局底部页脚。
- 个性化新增“整合分区 / 独立卡片”边框预设，默认整合分区。
- 模型选择区默认隐藏内部井字线，悬停时按鼠标位置呈现径向渐变分隔线。
- 13 个模型入口使用本地官方图标资源，最后一项自定义接口使用通用图标。
- 功能选择改为贴着文本输入框左上角的文件夹式页签。
- 文本框不透明度范围扩展为 15%–100%。
- 更新检查改为读取正式 Release 列表、选择最高语义版本，并禁止缓存“已是最新”。
- Release 工作流在发布后校验安装包、元数据和 GitHub 最新 Release。

### 依赖安全

- Capacitor Core、Android 与 CLI 整体升级到 `9.1.0`。
- `pnpm-workspace.yaml` 精确覆盖 cross-spawn、tar、glob、minimatch、plist、semver 到安全版本。
- `pnpm audit` 当前严重、高危、中危、低危均为 0。

### 验证

- `pnpm test`：36/36 通过。
- `pnpm build`：成功。
- `pnpm android:sync`：成功，Android `versionCode=8`、`versionName=0.3.3`。
- `pnpm desktop:smoke`：桥接正常，版本 `0.3.3`，置顶状态 `false → true → false`。
- `pnpm dist:win`：成功生成 `release/YanGou-Setup-0.3.3.exe`。
- 打包后 `release/win-unpacked/言构.exe --smoke-test`：退出码 0。
- 发布元数据：版本 `0.3.3`，安装体积 `411035949` 字节。
