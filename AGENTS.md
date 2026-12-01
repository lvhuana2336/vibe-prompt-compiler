## 错误捕获协议（每次会话强制生效）

### 触发条件（满足任一即触发，不需要用户提醒）
1. 用户明确否定我的做法，出现“不对 / 错了 / 不是这样 / 我说过 / 怎么又”等表述。
2. 我执行的命令失败，且原因是我自己的假设错误（不是网络、权限、环境缺失）。
3. 测试 / lint / 类型检查失败后，我修改代码才通过。
4. 同一类问题在同一会话中出现 2 次及以上。
5. 用户要求回滚或撤销我的改动。
6. 我在同一任务中返工 2 次及以上。

### 不触发的情况（避免污染）
- 一次性笔误且当场修正。
- 网络、权限、依赖未安装等环境问题。
- 用户需求变更（这是变更，不是错误）。
- 无法复现、无证据的猜测。

### 触发后的动作
1. 立即在 `MISTAKES.md` 追加一条记录，不要等任务结束，不要先征求用户同意。
2. 使用文件内模板，只填必要字段；证据不确定的写“待确认”。
3. 只追加，不删除、不改写历史条目。
4. 追加后继续当前任务，不打断工作流。
5. 同一根因第 2 次出现时，同时在 `AGENTS.md` 新增 `R-xxx` 硬性规则并在 `MISTAKES.md` 关联。

### 任务结束时的强制输出
每次完成任务后必须输出一行：
`错误捕获：无触发` 或 `错误捕获：已记录 M-YYYYMMDD-XXX`
缺失该行视为任务未完成。

### 规则升级阈值
- 同一根因复发 1 次：只留在 `MISTAKES.md`。
- 同一根因复发 ≥2 次：必须在 `AGENTS.md` 增加 `R-xxx` 硬性规则。
- 规则已存在但错误仍复发：不再加规则，改为注明“需 CI / Hook / 权限校验兜底”。

### 读取要求
- 开始编辑代码前，用关键词在 `MISTAKES.md` 中检索与当前任务模块相关的条目；命中则先阅读再动手。
- 不要全量读取 `MISTAKES.md`，避免占用上下文。

# AGENTS.md

## 必读

- 开始规划或编辑前，先阅读本文件。
- 涉及已有故障、发布、Electron、模型接口、UI 或 Android 时，先检索 `MISTAKES.md` 中相关条目。
- 需要项目全貌时阅读 `HANDOFF.md` 和 `README.md`；本文件只保留每次会话必须执行的硬规则。
- 证据优先级以用户在本会话中的明确纠正、实际失败输出、仓库代码、测试和 CI 为准；不要把猜测写成事实。

## 硬性规则

- **R-001：先确认任务边界和现有改动。**
  - 原因/关联：项目已有未跟踪文档和历史构建产物，误覆盖会造成证据丢失。
  - 验证方式：编辑前运行 `git status --short --branch`；记录并保留与本次任务无关的文件。

- **R-002：Windows 上必须使用正确的 Shell 语法。**
  - 使用 PowerShell 命令时显式选择 PowerShell/Pwsh，不要在 `bash`/`cmd` 中调用 `Get-Content`、`Select-Object`、`Sort-Object` 等命令。
  - 原因/关联：`M-20261025-001`；该问题多次造成命令失败和重复排查。
  - 验证方式：命令退出码为 0，且输出符合预期；含管道或引号时先用最小命令验证解析。
  - 规则复发兜底：`M-20261123-001` 表明复杂内联脚本仍可能绕过人工检查；后续应增加命令解析 Hook，禁止在 PowerShell 内联参数中使用未转义的反引号、`$()` 和模板字符串。

- **R-003：服务端或重大依赖变更必须验证真实生产运行路径。**
  - 涉及 `server/`、Express、SPA 路由或 Express 主版本升级时，不能只依赖构建成功。
  - 原因/关联：`M-20261027-001`。
  - 验证方式：运行 `pnpm test`、`pnpm build`，再启动 `pnpm start`，请求 `/`、`/api/health` 和 `/history/example`；后两者不得出现启动崩溃或 404。
  - Express 5 的 SPA 回退、`sendFile` 和 Windows 路径必须由 `tests/server.test.mjs` 覆盖。

- **R-004：Electron 主进程、preload 或 IPC 变更必须验证桥接和沙箱。**
  - preload 路径必须位于 `webPreferences.preload`；禁止移到 BrowserWindow 顶层。
  - 原因/关联：`M-20261030-001`。
  - 验证方式：运行 `pnpm desktop:smoke`，要求输出包含 `"desktopBridge":{"available":true`，并保留 `contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`。

- **R-005：模型接口不能只依据 HTTP 2xx 判断成功。**
  - OpenAI-compatible Base URL 必须使用 `shared/provider-endpoints.mjs` 归一化，禁止直接拼接 `/responses` 或 `/chat/completions`。
  - 原因/关联：`M-20261030-002`。
  - 验证方式：运行 `pnpm test`；覆盖完整端点、首页补 `/v1`、200 HTML 拒绝、`/models` 探测及仅在 404/405 时做 Chat/Responses 回退。
  - 连接测试优先使用无生成消耗的 `/models`；不得把网页 HTML 或空内容报告为连接成功。

- **R-006：Windows 发布必须使用确定性构建和显式发布边界。**
  - `electron-builder` 构建保持 `--publish never`，由 Release Workflow 通过 `gh release create` 发布。
  - Windows CI/本地打包应把 `TEMP`、`TMP`、`ELECTRON_BUILDER_CACHE` 放在同一驱动器，并上传失败诊断日志。
  - 原因/关联：`M-20261026-001`、`M-20261026-002`。
  - 验证方式：运行 `pnpm dist:win`，再以 `--smoke-test` 启动 `release/win-unpacked/言构.exe`，退出码必须为 0。

- **R-007：新增 UI 前先复用现有信息架构。**
  - 不得为输入页和结果页分别复制评分、追问、风险或模型入口；优先抽取共享组件。
  - 原因/关联：`M-20261030-003`。
  - 验证方式：搜索 `src/App.jsx` 中现有组件和同类入口；运行 `pnpm test:visual`，确认桌面/移动端无控制台错误和页面级横向溢出。

- **R-008：配置示例、健康信息和能力声明必须与代码真实一致。**
  - `.env.example` 中每个变量都必须有代码读取方，或明确标注未使用。
  - API 返回环境标识（如 `desktop`）时必须推导自真实运行上下文，不能硬编码。
  - 原因/关联：`M-20261121-001`、`M-20261121-002`。
  - 验证方式：用 `rg` 搜索变量名确认读取方；为运行环境字段增加断言或集成测试。

## 工作流程

1. 读取本文件；按任务检索相关 `MISTAKES.md` 条目和 `HANDOFF.md` 段落。
2. 运行 `git status --short --branch`，识别用户已有改动和未跟踪文件。
3. 只修改用户任务范围内的文件；不要顺手格式化、升级依赖或清理无关内容。
4. 对根因相同的错误合并记录，不按每次现象重复新增条目。
5. 完成实现后按下方验证矩阵执行最小充分检查。
6. 如果发现新的确认错误，更新 `MISTAKES.md`；只有“每次都会导致复发”的教训才升级为规则。
7. 未获得用户明确要求时，不执行 `git commit`、`git push`、创建 PR/Release 或修改远端设置。

## 验证要求

- 所有改动：运行 `git diff --check`，并确认 `git status --short` 中没有意外文件。
- 常规逻辑改动：运行 `pnpm test` 和 `pnpm build`。
- 服务端/路由改动：额外执行 R-003 的生产服务运行检查。
- Electron/preload/IPC 改动：额外运行 `pnpm desktop:smoke`。
- UI/CSS 改动：启动 `pnpm dev` 后运行 `pnpm test:visual`。
- Windows 打包/发布改动：额外运行 `pnpm dist:win` 和打包后 Smoke。
- Android 改动：运行 `pnpm android:sync`；只有存在 Android SDK、签名和真机结果时才能声明 APK 已验证。
- 模型 Provider 改动：运行 Adapter 测试；没有真实 Key 时必须声明“仅模拟验证”，不得写成真实连通。

## 禁止事项

- 禁止用 HTTP 200、非空字符串或“没有抛异常”代替协议/内容验证。
- 禁止在 Express 5 中恢复 `app.get("*")` 或用未指定 `root` 的 Windows 绝对路径调用 `sendFile`。
- 禁止降低 Electron 的 `contextIsolation`、`sandbox` 安全设置或启用渲染层 Node.js。
- 禁止提交 API Key、`.env`、真实 Provider 响应中的敏感字段或未脱敏日志。
- 禁止静默覆盖用户未提交改动，禁止执行 `git reset --hard`、`git checkout --` 等破坏性清理。
- 禁止把 PWA、Capacitor 工程或 Windows 未签名安装包描述为“Android APK 已完成”或“静默自动更新已完成”。

## 维护说明

- 新错误先记录到 `MISTAKES.md`，必须包含文件、命令、提交或会话证据。
- 同一根因复发时提高原条目复发次数，不新增重复规则。
- `AGENTS.md` 控制在 150 行以内；任务专属细节留在 `MISTAKES.md`、`HANDOFF.md` 或后续 Skill。
- Electron 桥接、Provider 协议、生产路由和 Windows 发布等严重问题应优先由 Smoke Test/CI/Workflow 强制校验，不能只靠文档提醒。
