# MISTAKES.md

> 本文件记录已确认的项目错误与防复发做法。规划或编辑前，先检索与当前任务相关的条目。

## 证据范围与缺口

- 已检查本会话中的用户纠正、失败命令、测试输出和构建输出。
- 已检查最近 30 天全部本地提交、commit diff、reflog；未发现 revert/rollback 提交。
- 已检查公开 Issue/PR 评论：当前无非 Dependabot 的人类 review 纠正。
- 已检查历史失败 Actions：`40311689495`、`40312464809`、`41057870163`。公开注释只保留退出码摘要，详细错误同时来自本会话的原始命令输出。
- 未取得真实 DragonAPI 有效 Key/模型成功的端到端证据；仅有无 Key 401、URL 探测和 mock 测试。
- 本机没有 Android SDK、Android 签名证书或 Windows 代码签名证书，因此未验证 APK 和签名更新。

## 错误索引

| ID | 场景 | 状态 | 关联规则 |
|---|---|---|---|
| M-20261025-001 | Windows 命令使用错误 Shell，反复失败 | 已修复 | R-002 |
| M-20261025-002 | “后台”需求未被产品类型识别，测试失败 | 已修复 | — |
| M-20261026-001 | Windows 打包临时目录与缓存跨卷，安装器构建失败 | 已修复 | R-006 |
| M-20261026-002 | 标签触发 electron-builder 隐式发布，构建后因无 Token 失败 | 已修复 | R-006 |
| M-20261027-001 | Express 5 升级后生产路由启动/回退失败，原测试未覆盖 | 已修复 | R-003 |
| M-20261030-001 | Electron preload 放错层级，IPC 桥不可用 | 已修复 | R-004 |
| M-20261030-002 | 中转站 Base URL 拼接错误，200 HTML 被误判成功 | 已修复 | R-005 |
| M-20261030-003 | 首版复制评分/追问/模型入口，造成 UI 重复 | 已修复 | R-007 |
| M-20261121-001 | `/api/health` 硬编码 `desktop: true` | 已确认 | R-008 |
| M-20261121-002 | `.env.example` 暴露代码未读取的变量 | 已确认 | R-008 |
| M-20261122-004 | 可选存储体积被 `Number(null)` 误判为 0 | 已修复 | — |
| M-20261122-005 | 更新弹窗视觉测试按钮选择器不唯一 | 已修复 | — |
| M-20261122-006 | PowerShell 未转义 Git revision 的 `^` 表达式 | 已修复 | — |
| M-20261122-007 | GitHub API 重新序列化提交导致 SHA 不一致 | 已修复 | — |
| M-20261122-008 | Release Workflow 将两个发布资产拼成一个路径 | 已修复 | R-006 |
| M-20261123-001 | 内联 Node 脚本反引号被 PowerShell 执行 | 已修复 | R-002 |
| M-20261123-002 | 视觉测试早于设置防抖写入刷新页面 | 已修复 | — |
| M-20261123-003 | 图像精简提示词丢失视觉风格 | 已修复 | — |
| M-20261201-001 | v0.3.2 主题 Tooltip 焦点与卡片 Grid 高度假设错误 | 已修复 | — |
| M-20261201-002 | PowerShell `foreach` 后直接管道输出导致解析失败 | 已修复 | R-002 |
| M-20261201-003 | HANDOFF 行尾空格触发提交前 diff 检查失败 | 已修复 | — |
| M-20261207-001 | 在 bash 中执行 PowerShell 读取命令 | 已修复 | R-002 |
| M-20261207-002 | 圆角审计引用了已移除的 task-tabs 元素 | 已修复 | — |
| M-20261207-003 | 仅缩小圆角，未按要求整合分区和减少边界 | 已修复 | — |
| M-20261207-004 | Electron 截图脚本忽略已打开的设置抽屉 | 已修复 | — |
| M-20261207-005 | pnpm 11 忽略了 package.json 中的 overrides | 已修复 | — |
| M-20261207-006 | GitHub API 临时脚本把多行提交消息发送为数组 | 已修复 | — |

## 错误详情

### M-20261025-001：Windows 命令使用错误 Shell

- 日期：2026-10-25 至 2026-10-27
- 状态：已修复
- 场景：在 Windows PowerShell 项目目录执行文件读取、过滤和 Git 查询。
- 错误表现：调用器使用 `bash` 承载 PowerShell 语法，先后出现：
  - `'Get-ChildItem' 不是内部或外部命令`
  - `'Get-Content' 不是内部或外部命令`
  - `'Select-Object' 不是内部或外部命令`
  - `'Sort-Object' 不是内部或外部命令`
  - `rg` 正则中的 `|` 被错误解析，报 `文件名、目录名或卷标语法不正确`
- 证据：本会话多次原始工具输出；2026-10-27 的 Git 查询同样因 Shell 解析失败。
- 根因：把 PowerShell 脚本放进 `bash`/`cmd` 解析环境，且未先验证管道的参数边界。
- 正确做法：Windows 命令显式使用 PowerShell/Pwsh；复杂正则使用单引号或将脚本作为单一参数传入；失败时先检查 Shell 和退出码，不重复同一命令。
- 关联规则：R-002
- 复发次数：6
- 备注：不需要 CI；应通过 Agent 操作规范强制执行。

### M-20261025-002：“后台”需求未被产品类型识别

- 日期：2026-10-25
- 状态：已修复
- 场景：本地编译器测试，输入“给现有 React 后台增加可筛选、可导出的订单管理页。”
- 错误表现：测试断言期望 `projectType === "dashboard"`，实际为 `"unknown"`。
- 证据：本会话测试失败输出；修复后由 `tests/compiler.test.mjs` 持续覆盖。
- 根因：`detectProject` 只匹配“管理后台/后台管理/看板/dashboard”，遗漏单独出现的“后台”。
- 正确做法：领域词表新增真实表达；每次关键词规则修改都补正向或反向回归用例。
- 关联规则：—
- 复发次数：1
- 备注：属于产品识别词表问题，不升级为全局硬规则。

### M-20261026-001：Windows 打包跨卷临时目录失败

- 日期：2026-10-26
- 状态：已修复
- 场景：本地与 GitHub Windows Runner 构建 NSIS 安装包。
- 错误表现：本地 `directory rename failed ... EXDEV`，随后复制 `elevate.exe` 报 `UNKNOWN: unknown error`；CI Run `40311689495` 在 `Build Windows installer` 失败。
- 证据：本会话构建日志、失败 Run `40311689495`、修复提交 `c7ea781 ci: stabilize Windows release packaging`。
- 根因：electron-builder 缓存和系统临时目录位于不同卷，Windows 文件移动/复制在交叉卷环境不稳定。
- 正确做法：本地和 CI 将 `TEMP`、`TMP`、`ELECTRON_BUILDER_CACHE` 指向同一驱动器；CI 失败时上传 `release-build.log` 和 builder 诊断文件。
- 关联规则：R-006
- 复发次数：2
- 备注：已由 Release Workflow 固化；属于 Windows 构建环境陷阱。

### M-20261026-002：electron-builder 隐式发布失败

- 日期：2026-10-26
- 状态：已修复
- 场景：推送 `v0.1.0` 标签，由 GitHub Actions 构建安装包。
- 错误表现：安装包已成功构建，随后命令返回 1，日志为 `GitHub Personal Access Token is not set, neither programmatically, nor using env "GH_TOKEN"`；CI Run `40312464809` 失败。
- 证据：本会话失败构建日志、Run `40312464809`、修复提交 `a360dbd ci: disable implicit electron-builder publishing`。
- 根因：带有 Git 标签时 electron-builder 自动进入发布流程；Workflow 实际上由后续 `gh release create` 负责发布，构建命令未显式禁用发布。
- 正确做法：构建脚本保持 `electron-builder ... --publish never`；发布权限和 Release 创建只保留在独立 Workflow 步骤中。
- 关联规则：R-006
- 复发次数：1
- 备注：需要由发布 Workflow 强制，不能只靠记忆。

### M-20261027-001：Express 5 生产路由未覆盖

- 日期：2026-10-27
- 状态：已修复
- 场景：升级 Express 4.21.2 → 5.3.0 后启动生产服务。
- 错误表现：
  - 启动时：`PathError [TypeError]: Missing parameter name at index 1: *; visit https://git.new/pathToRegexpError for info`
  - 改用正则路由后，`/history/example` 请求出现 `NotFoundError: Not Found`
- 证据：本会话生产启动与 HTTP 验证输出；修复提交 `4d6497e fix: prepare production server for Express 5`；新增 `tests/server.test.mjs`。
- 根因：只检查依赖 PR 的 `pnpm test`/build 是否通过，未验证生产静态路由；Express 5 不再接受旧的 `app.get("*")`，且 Windows 下 `sendFile` 的绝对路径行为不同。
- 正确做法：使用 `app.get(/.*/)`，并调用 `sendFile("index.html", { root: path.join(root, "dist") })`；测试必须真实启动服务并请求 `/`、SPA 深链、`/api/health` 和 400 分支。
- 关联规则：R-003
- 复发次数：2
- 备注：已由 `tests/server.test.mjs` 固化；后续 Express 主版本升级必须重跑。

### M-20261030-001：Electron preload 放错层级

- 日期：2026-10-30
- 状态：已修复
- 场景：为 v0.2.0 增加版本查询、更新检查和 IPC 桥。
- 错误表现：Electron Smoke 正常加载页面，但输出 `"desktopBridge":{"available":false}`；没有明显的 preload-error。
- 证据：本会话 Smoke 输出；`electron/main.mjs` 修复 diff；提交 `3c211cd`。
- 根因：首次实现把 `preload` 写在 `BrowserWindow` 顶层，实际位置必须在 `webPreferences.preload`；原 Smoke 只检查标题和本地健康接口，没有断言桥接。
- 正确做法：保持 `webPreferences.preload`；在 `desktop:smoke` 中执行 `window.yangouDesktop.getAppInfo()`，要求 `available: true`；同时保留 `preload-error` 日志监听。
- 关联规则：R-004
- 复发次数：1
- 备注：已由 `electron/main.mjs` 的 Smoke 断言固化；严重，需强制检查。

### M-20261030-002：中转站 URL 与 200 HTML 假成功

- 日期：2026-10-30
- 状态：已修复
- 场景：用户反馈通过 `https://newapi.dragon3api.com/` 接入 OpenAI 中转站时连接异常。
- 错误表现：旧代码仅去掉末尾 `/` 后拼接 `/responses`；若 Base URL 是站点首页，会请求站点页面而不是 `/v1` API。无 Key 探测中，错误根路径返回 `200 text/html`，旧逻辑只看 `response.ok`，无法可靠判断真实 API 成功。
- 证据：本会话用户反馈与公开探测：
  - `https://newapi.dragon3api.com/v1/responses` → `401 Invalid token`
  - 站点根路径下的 `/responses` 返回 HTML
  - 修复提交 `3c211cd`
  - `tests/model-adapters.test.mjs`、`tests/provider-endpoints.test.mjs`
- 根因：把不同网关的 Base URL 输入格式视为固定值；把 HTTP 2xx 等同于 JSON 协议成功；连接测试还混用了生成请求和结构化输出能力。
- 正确做法：统一使用 `normalizeOpenAIEndpoint`；支持首页、`/v1`、完整 `/responses`、`/chat/completions`；连接测试请求 `/models`；检查 Content-Type/JSON；仅对 404/405 做协议回退。
- 关联规则：R-005
- 复发次数：1 个已知用户事件，内部有两种失败模式
- 备注：需要继续用真实有效 Key/模型做最终端到端验收；当前离线证据不足以证明所有模型成功。

### M-20261030-003：UI 模块和入口重复

- 日期：2026-10-30
- 状态：已修复
- 场景：v0.1.0 工作台向 v0.2.0 整合。
- 错误表现：`6e56f4a:src/App.jsx` 同时存在 `LiveInspector`、`ResultInspector`、5 个并列输出 Tab，以及多个模型设置/升级入口；用户明确要求“删除功能重复模块，整合功能相近板块”。
- 证据：本会话用户纠正；旧提交 `6e56f4a:src/App.jsx` 的 `TAB_OPTIONS`、`LiveInspector`、`ResultInspector`、`upgrade-model-card`；修复提交 `3c211cd`。
- 根因：先按页面阶段分别实现相似功能，没有先抽取共享评分、问题和输出状态，导致同一信息重复展示。
- 正确做法：新增 UI 前搜索现有组件和状态；输入/结果共用 `ScoreOverview`；追问与风险合并为“待处理问题”；输出采用“提示词/交付资料”两层结构；保留一个模型入口。
- 关联规则：R-007
- 复发次数：1
- 备注：当前 `App.jsx` 仍较大，建议后续拆组件，但不要重复新增同类模块。

### M-20261121-001：健康接口硬编码 desktop 状态

- 日期：2026-11-21
- 状态：已确认
- 场景：同一 Express 服务被 Web 和 Electron 使用。
- 错误表现：`server/app.mjs:82` 固定返回 `desktop: true`，公开 Web 服务也会报告桌面环境。
- 证据：`server/app.mjs:82`；`HANDOFF.md` 已知问题章节；本地浏览器服务与 Electron 都复用 `startLocalServer`。
- 根因：为复用服务端而忽略了运行上下文注入，把“当前主要用于 Electron”误当成“服务永远是桌面”。
- 正确做法：由启动方传入 `runtime: "web" | "desktop"` 或在响应中省略该字段；在 `tests/server.test.mjs` 断言真实值。
- 关联规则：R-008
- 复发次数：1
- 备注：尚未修复；改动范围应限制在配置传递和测试。

### M-20261121-002：环境变量示例包含未读取变量

- 日期：2026-11-21
- 状态：已确认
- 场景：整理交接文档时核对环境变量。
- 错误表现：`.env.example` 包含 `OPENAI_BASE_URL`、`OPENAI_MODEL`，但当前代码没有读取这两个变量。
- 证据：`.env.example:3`、`.env.example:4`；全仓库搜索仅找到示例定义，没有消费点。
- 根因：示例模板沿用通用 OpenAI 配置，没有逐项验证当前 Adapter 是否读取。
- 正确做法：删除无效变量，或实现读取并在测试中覆盖；新增环境变量时必须同步代码、示例和 README。
- 关联规则：R-008
- 复发次数：1
- 备注：尚未修复；不要仅凭变量名推断配置有效。

## 待确认

### M-20261122-001：记住 API Key 仅通过测试连接写入持久化标志

- 日期：2026-11-22
- 状态：待确认
- 场景：模型设置中勾选“记住密钥”。
- 证据：`src/App.jsx:1145` 只在 `persistApiKey` 为真时保存 Key；`testConnection(persistApiKey)` 在测试连接时写入该字段。
- 不确定点：用户是否预期勾选后立即保存，还是“测试并保存”是产品设计；尚无用户复现或明确纠正。
- 暂定建议：明确保存按钮/自动保存语义，并补交互测试。
- 关联规则：R-008

### M-20261122-002：公开 PWA 的模型模式是否存在预期落差

- 日期：2026-11-22
- 状态：待确认
- 场景：GitHub Pages 仅提供静态文件，默认没有 `/api` 后端。
- 证据：`src/lib/platform.js` 的相对 API 路径；`README.md` 说明可用 `VITE_YANGOU_API_BASE_URL`；当前未部署远程后端。
- 不确定点：用户是否接受“公开 PWA 仅保证本地编译”，还是要求公开 PWA 也提供完整模型能力。
- 暂定建议：明确产品承诺；若要求模型，在部署后端后补 CORS、鉴权、限流和构建变量。
- 关联规则：R-008

### M-20261122-003：视觉脚本 Chrome 路径不可移植

- 日期：2026-11-22
- 状态：待确认
- 场景：在非当前 Windows 开发机运行 `pnpm test:visual`。
- 证据：`scripts/visual-check.mjs` 把 `C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe` 写死。
- 不确定点：尚未在另一操作系统或不同 Chrome 安装路径实际复现失败。
- 暂定建议：支持 `CHROME_PATH` 环境变量和自动探测；在 CI 中引入浏览器安装步骤后再强制执行。
- 关联规则：R-007

## 已确认（续）

### M-20261122-004：可选存储体积被 `Number(null)` 误判为 0

- 日期：2026-11-22
- 状态：已修复
- 场景：为 v0.2.1 更新弹窗估算更新前后磁盘占用。
- 错误表现：`buildStorageEstimate` 把缺失的 `nextBytes: null` 转成 `0`，返回“更新后 0 B”并标记为精确值；`pnpm test` 21/22 通过，1 项存储估算断言失败。
- 证据：`tests/update-utils.test.mjs` 失败输出，actual 为 `estimatedNextBytes: 0, estimated: false`。
- 根因：只考虑数值类型合法性，忽略 `Number(null) === 0` 的 JavaScript 转换语义。
- 正确做法：先排除 `null`、`undefined` 和空字符串，再做数值转换；缺失值必须保留为 `null`，由调用方走保守估算。
- 关联规则：无
- 复发次数：1

### M-20261122-005：更新弹窗视觉测试按钮选择器不唯一

- 日期：2026-11-22
- 状态：已修复
- 场景：Playwright 验收 v0.2.1 自动更新弹窗。
- 错误表现：`pnpm test:visual` 失败，`getByRole("button", { name: "稍后更新" })` 同时匹配弹窗遮罩和主按钮，触发 strict mode violation。
- 证据：Playwright 输出列出 `.update-dialog-backdrop` 与 `.update-later-button` 两个匹配元素。
- 根因：只按可见文本和无障碍名称定位，没有考虑遮罩为关闭功能设置了相同的 `aria-label`。
- 正确做法：交互测试优先使用稳定的组件类或为遮罩使用更明确、不会与操作按钮重名的名称。
- 关联规则：无
- 复发次数：1

### M-20261122-006：PowerShell 未转义 Git revision 的 `^` 表达式

- 日期：2026-11-22
- 状态：已修复
- 场景：创建 v0.2.1 提交后读取提交树 SHA，准备通过 GitHub API 发布。
- 错误表现：`git rev-parse HEAD^{tree}` 被 PowerShell 解释为控制字符/错误参数，输出 `fatal: ambiguous argument 'dAByAGUAZQA='`。
- 证据：发布命令输出；提交本身已成功生成 `5b06b88`。
- 根因：在 PowerShell 中直接传递含 `^` 的 Git revision 表达式，未加单引号保护。
- 正确做法：Windows PowerShell 调用含 `^`、`{}`、`*` 等 shell 元字符的 Git revision 时使用单引号包裹。
- 关联规则：R-002
- 复发次数：1

### M-20261122-007：GitHub API 重新序列化提交导致 SHA 不一致

- 日期：2026-11-22
- 状态：已修复
- 场景：标准 Git HTTPS 通道不可达时，通过 GitHub Git Data API 发布 v0.2.1。
- 错误表现：API 创建树后 SHA 与本地一致，但创建提交后得到 `083ff0db…`，本地提交为 `5b06b889…`，脚本按保护逻辑停止，未更新 `main` 或标签。
- 证据：发布脚本输出 `Commit mismatch`；无远端引用被修改。
- 根因：假设 GitHub API 会生成与本地 Git 完全相同的提交对象，但没有先比较提交对象的完整序列化字段。
- 正确做法：发布前抓取 API 创建的提交对象与 `git cat-file -p` 内容逐字段比较；如果 API 无法保持 SHA，应改为上传本地 Git 对象或使用可用的 Git 传输通道。
- 关联规则：无
- 复发次数：1

### M-20261122-008：Release Workflow 将两个发布资产拼成一个路径

- 日期：2026-11-22
- 状态：已修复
- 场景：v0.2.1 的 Windows Release Workflow 上传安装包和发布元数据。
- 错误表现：构建、测试、元数据生成和 Artifact 上传均成功，但 `Publish GitHub release` 失败，日志显示 `gh` 收到拼接后的单一路径 `YanGou-Setup-0.2.1.exe...release-metadata.json`。
- 证据：Actions Run `45028388956`，失败 Job 日志；未生成 GitHub Release。
- 根因：在原生命令调用中直接使用 `@($assets + $metadata)`，PowerShell 将表达式结果作为一个参数传递，没有逐项展开。
- 正确做法：先构造明确的文件数组，再用 PowerShell 数组展开传入 `gh release create`；发布后通过 API 验证 Release 和全部资产。
- 关联规则：R-006
- 复发次数：1

### M-20261123-001：内联 Node 脚本反引号被 PowerShell 执行

- 日期：2026-11-23
- 状态：已修复
- 场景：批量把 CSS 字号改为 `calc(... * var(--text-scale))`。
- 错误表现：`node -e` 参数中的 JavaScript 模板字符串反引号被 PowerShell 当作命令替换，脚本在执行前被破坏，文件未写入。
- 证据：Node 报 `SyntaxError: Expected ';', got ':'`，文件保持不变。
- 根因：再次忽略 Windows PowerShell 会解释反引号和 `$()`；同一类问题已在 M-20261122-006 出现。
- 正确做法：复杂脚本改写入脚本文件后执行，或避免反引号、`$()` 与模板字符串；命令执行前检查解析结果。
- 关联规则：R-002（规则已存在，需要 CI/Hook 兜底）
- 复发次数：2（根因关联 M-20261122-006）

### M-20261123-002：视觉测试早于设置防抖写入刷新页面

- 日期：2026-11-23
- 状态：已修复
- 场景：Playwright 验收关闭自动更新后刷新页面。
- 错误表现：只等待旧 `yangou.updates.auto.v1` 写入便刷新，新的用户设置文件尚未落盘；页面重新加载旧值后自动弹窗，后续点击被遮罩拦截。
- 证据：`pnpm test:visual` 的 pointer interception 日志，等待目标为 `.update-dialog-backdrop`。
- 根因：测试假设所有设置存储同步写入，忽略了新持久化层的 260ms 防抖。
- 正确做法：跨刷新持久化测试必须等待实际持久化键或文件版本更新，而不是等待旧兼容键。
- 关联规则：无
- 复发次数：1

### M-20261123-003：图像精简提示词丢失视觉风格

- 日期：2026-11-23
- 状态：已修复
- 场景：v0.3.0 图像提示词生成的单元测试。
- 错误表现：完整提示词包含“高级商业摄影”，但 `concisePrompt` 只拼接业务目标、目标工具和结构，丢失风格与比例等关键字段。
- 证据：`pnpm test` 中 `营销内容可生成可直接使用的图像提示词` 断言失败，实际精简提示词不含视觉风格。
- 根因：所有产出格式共用同一段精简提示词模板，没有为图像格式保留专属必要字段。
- 正确做法：精简提示词按产出格式生成；图像至少保留主体、风格、比例和负面提示约束。
- 关联规则：无
- 复发次数：1

### M-20261201-001：主题 Tooltip 焦点与卡片 Grid 高度假设错误

- 日期：2026-12-01
- 状态：已修复
- 场景：v0.3.2 专业工具主题的 CSS 实现与 Playwright 视觉验收。
- 错误表现：首轮 Tooltip 只响应 `:focus-visible`，脚本聚焦后 12 秒超时；修正焦点样式后，五张主题卡又被外层 Grid 拉伸并挤压名称，截图显示布局不合格。
- 证据：`pnpm test:visual` 在 `scripts/visual-check.mjs:120` 超时；修复前截图 `artifacts/screenshots/theme-blueprint-light.png`、`theme-terminal-dark.png`。
- 根因：只按理想浏览器交互假设编写焦点选择器，并把 Grid 子项默认拉伸当作固定内容高度，没有先用截图验证。
- 正确做法：可聚焦 Tooltip 同时覆盖 `:focus` 与 `:focus-visible`；设置页外层和主题网格显式 `align-content/items: start`，主题卡使用明确高度，并在视觉验收中生成每个主题的截图。
- 关联规则：无
- 复发次数：1

### M-20261201-002：PowerShell `foreach` 后直接管道输出导致解析失败

- 日期：2026-12-01
- 状态：已修复
- 场景：本地调试服务启动后的 HTTP 资源批量检查。
- 错误表现：`foreach (...) { ... } | Format-Table` 被 PowerShell 判定为 “An empty pipe element is not allowed”。
- 证据：本会话 `Invoke-WebRequest` 批量检查命令的 ParserError。
- 根因：在 PowerShell 中把 `foreach` 语句当作可直接接管道的表达式，没有改用 `ForEach-Object` 或先收集数组。
- 正确做法：语句形式的循环先赋值，或使用 `$urls | ForEach-Object { ... }`；含管道的命令先做最小解析验证。
- 关联规则：R-002
- 复发次数：同类规则再次发生；规则已存在，需 CI / Hook / 权限校验兜底，不新增重复硬规则。
- 后续复发：2026-12-01 查询 GitHub Actions Job 时再次使用 `foreach (...) { ... } | Format-Table`，触发相同 ParserError；应优先采用 `$rows = foreach (...) { ... }; $rows | Format-Table`。

### M-20261201-003：HANDOFF 行尾空格触发提交前 diff 检查失败

- 日期：2026-12-01
- 状态：已修复
- 场景：v0.3.2 提交前执行 `git diff --cached --check`。
- 错误表现：`HANDOFF.md` 头部 Markdown 换行保留了行尾双空格，检查返回失败并阻止继续提交。
- 证据：本会话 `git diff --cached --check` 输出 `HANDOFF.md:3` 至 `HANDOFF.md:6` trailing whitespace。
- 根因：编辑文档头部时沿用了 Markdown 强制换行的行尾空格，没有在暂存后先运行空白检查。
- 正确做法：提交前固定执行 `git diff --cached --check`；需要段落换行时使用自然空行或 HTML 换行，避免无必要行尾空格。
- 关联规则：无
- 复发次数：1

### M-20261207-001：在 bash 中执行 PowerShell 读取命令

- 日期：2026-12-07
- 状态：已修复
- 场景：为 v0.3.3 新功能审查 Electron、首页页脚和 CSS 圆角使用。
- 错误表现：两条并行命令指定 `bash`，却调用 `Get-Content`、`Measure-Object` 等 PowerShell 命令，均返回“不是内部或外部命令”。
- 证据：本会话两条工具调用的 bash 退出码和命令不存在错误。
- 根因：在明确是 Windows PowerShell 工作区时，工具调用参数误设为 `bash`。
- 正确做法：所有 PowerShell 读写、过滤和统计命令显式使用 `powershell`；并发调用逐项核对 Shell 后再发送。
- 关联规则：R-002
- 复发次数：规则已存在但再次发生，需 CI / Hook / 权限校验兜底，不新增重复硬规则。
- 后续复发：2026-12-07 为浏览器标注修正读取 `App.jsx` 与 `styles.css` 时再次指定 `bash`，`Get-Content` 命令不存在；应继续使用 PowerShell。

### M-20261207-002：圆角审计引用了已移除的 task-tabs 元素

- 日期：2026-12-07
- 状态：已修复
- 场景：v0.3.3 Debug 预览的 Playwright 圆角审计。
- 错误表现：审计脚本查找 `.task-tabs`，该元素已从当前 React 界面移除，只残留旧 CSS，导致半径为 `null` 并使视觉测试退出。
- 证据：`pnpm test:visual` 输出 `Chrome cleanup failed` 与 `compactRadiusAudit`。
- 根因：按样式表旧类名编写运行时审计，没有先核对当前 DOM 实际使用的组件。
- 正确做法：运行时审计只引用当前 React 实际渲染的选择器；删除无引用的旧 CSS，避免样式和 DOM 继续漂移。
- 关联规则：无
- 复发次数：1

### M-20261207-003：仅缩小圆角，未按要求整合分区和减少边界

- 日期：2026-12-07
- 状态：已修复
- 场景：v0.3.3 Debug 预览的边框视觉调整。
- 错误表现：首版只统一缩小了 `border-radius`，页面仍保留大量独立卡片边界；用户明确纠正需要整合圆角方框部分并减少边界。
- 证据：用户反馈“我需要的是把圆角方框部分整合，减少边界”；修复前截图 `artifacts/screenshots/01-intro.png` 和 `04-settings.png`。
- 根因：把视觉疲劳主要归因于圆角数值，没有改变信息容器的边界层级。
- 正确做法：把当前效果保留为可选“独立卡片”预设，新增“整合分区”预设，通过共享外框、内部分隔线和无框内容区减少嵌套边界。
- 关联规则：无
- 复发次数：1

### M-20261207-004：Electron 截图脚本忽略已打开的设置抽屉

- 日期：2026-12-07
- 状态：已修复
- 场景：通过 CDP 截取 v0.3.3 Debug 版的模型图标和边框预设。
- 错误表现：设置抽屉已打开时，脚本仍点击主页“设置”按钮，点击被 `.drawer-head` 拦截并超时。
- 证据：Playwright 日志显示 `<div class="drawer-head">` intercepts pointer events。
- 根因：截图脚本没有先检查应用当前 UI 状态，直接假设主页无遮罩。
- 正确做法：自动化脚本先判断目标抽屉是否已存在，已存在时直接切换内部 Tab；不存在时才点击入口。
- 关联规则：无
- 复发次数：1

### M-20261207-005：pnpm 11 忽略了 package.json 中的 overrides

- 日期：2026-12-07
- 状态：已修复
- 场景：为依赖告警添加 pnpm 安全版本覆盖。
- 错误表现：`pnpm install` 警告 `The "pnpm" field in package.json is no longer read by pnpm`，`pnpm.overrides` 被忽略，锁文件未更新。
- 证据：本会话 `pnpm install` 输出及 `package.json` 中的 `pnpm.overrides`。
- 根因：沿用旧版 pnpm 配置位置，没有按当前 pnpm 11 的配置模型写入 `pnpm-workspace.yaml`。
- 正确做法：将安全覆盖写入 `pnpm-workspace.yaml` 的 `overrides` 字段，执行 `pnpm install` 后再用 `pnpm why` 和审计确认版本实际生效。
- 关联规则：无
- 复发次数：1

### M-20261207-006：GitHub API 临时脚本把多行提交消息发送为数组

- 日期：2026-12-07
- 状态：已修复
- 场景：Git 传输通道不可达时，通过 GitHub Git Data API 推送已完成的本地提交。
- 错误表现：创建提交请求返回 HTTP 422，提示 `message` 字段收到字符串与空字符串组成的数组。
- 证据：本会话 GitHub API 响应 `For 'properties/message', ["fix: ...", ""] is not a string`；树 SHA 已先验证一致，远端 `main` 尚未移动。
- 根因：PowerShell 外部命令结果按行返回数组，脚本直接调用 `.TrimEnd()` 后仍把数组传给 API。
- 正确做法：显式用换行连接 Git 输出后再 `TrimEnd()`；API 写操作前继续使用“树 SHA + 提交对象 SHA”双重校验，未通过时不得移动引用。
- 关联规则：无
- 复发次数：1

## 已排除的一次性候选

- 首次 GitHub Pages 部署失败 `Resource not accessible by integration`：原因是仓库尚未启用 Pages，启用后同一代码成功，不作为代码错误规则。
- 空仓库首次同时推送 `main` 和标签时 Release 未触发：重新推送标签后成功，缺少可稳定复现证据，不升级规则。
- pnpm ignored build scripts、Electron 镜像下载、临时权限错误：属于环境/供应链配置，未作为业务错误记录。
- `HANDOFF.md` 中一次“Electron 52 MB”措辞在交付前自行修正，未造成用户可见错误，未升级为项目级规则。

## 追加模板与说明

> 编辑代码前先按关键词检索本文件。本文件只记录会复发的错误，不记一次性笔误。

- 使用下方模板追加记录，只填必要字段；证据不确定时写入“待确认”区域。
- 只追加，不删除、不改写历史条目。
- 同一根因复发时提高原条目复发次数，不新增重复记录。

<!-- 追加模板：复制下面这段，替换尖括号内容 -->
### M-YYYYMMDD-001：<一句话标题>
- 日期：YYYY-MM-DD
- 状态：已确认 / 待确认
- 场景：<模块 / 任务 / 触发条件>
- 错误表现：<具体发生了什么>
- 证据：<用户纠正原话 / commit / 失败日志路径>
- 根因：<我当时的哪个假设或决策错了>
- 正确做法：<下次遇到同类场景的具体步骤>
- 关联规则：\<R-xxx 或 无>
- 复发次数：1
