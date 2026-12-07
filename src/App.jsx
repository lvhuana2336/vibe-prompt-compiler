import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Braces,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  CircleHelp,
  Clock3,
  Copy,
  Database,
  Download,
  DownloadCloud,
  Eye,
  EyeOff,
  ExternalLink,
  FileCode2,
  Gauge,
  HardDrive,
  History,
  ImagePlus,
  KeyRound,
  Layers3,
  LoaderCircle,
  Menu,
  Moon,
  Palette,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  RotateCw,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TerminalSquare,
  Trash2,
  Upload,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import {
  EXAMPLE_IDEAS,
  PROVIDER_PRESETS,
  TASK_PRESETS,
  TOOL_PRESETS,
} from "./data/providers.js";
import {
  ARTIFACT_PRESETS,
  CONTENT_EXAMPLES,
  CONTENT_TARGETS,
  CREATION_MODES,
  getArtifactPreset,
  getContentScenes,
  getContentTarget,
  getModePreset,
} from "./data/scenes.js";
import {
  compileLocally,
  getPromptForTab,
  mergeAiResult,
} from "./lib/compiler.js";
import { compileContentLocally } from "./lib/content-compiler.js";
import {
  describeProtocol,
  isOpenAICompatibleKind,
  normalizeOpenAIEndpoint,
  previewProviderEndpoint,
} from "../shared/provider-endpoints.mjs";
import { formatByteSize } from "../shared/update-utils.mjs";
import {
  clearPersistedHistory,
  clearWallpaper,
  loadUserData,
  loadWallpaper,
  saveHistory,
  saveUserSettings,
  selectWallpaper,
} from "./lib/user-data.js";
import {
  apiUrl,
  isNativeAndroid,
  platformLabel,
  remoteApiBaseUrl,
} from "./lib/platform.js";

const STORAGE_KEYS = {
  providerConfigs: "yangou.provider.configs.v1",
  providerId: "yangou.provider.id.v1",
  history: "yangou.history.v1",
  autoCheckUpdates: "yangou.updates.auto.v1",
  userSettings: "yangou.user.settings.v1",
};

const DEFAULT_APPEARANCE = {
  fontScale: "standard",
  fieldOpacity: 88,
  theme: "meadow",
  borderPreset: "integrated",
  mode: "system",
  wallpaperEnabled: false,
  wallpaperFit: "cover",
  wallpaperDim: 40,
};

const LEGACY_THEME_MAP = {
  ocean: "blueprint",
  clay: "industrial",
  graphite: "titanium",
};

const DEFAULT_HISTORY_SETTINGS = {
  enabled: true,
  limit: 100,
};

const FONT_SCALE_OPTIONS = [
  { id: "small", label: "小", value: 0.9 },
  { id: "standard", label: "标准", value: 1 },
  { id: "large", label: "大", value: 1.1 },
  { id: "xlarge", label: "特大", value: 1.2 },
];

const THEME_OPTIONS = [
  {
    id: "meadow",
    label: "原野绿",
    description: "保留原有明亮配色与灵感感。",
    colors: ["#d8ff63", "#a8d52c", "#f2764d"],
  },
  {
    id: "blueprint",
    label: "架构蓝图",
    description: "深海蓝图与青蓝网格，适合系统设计与工程分析。",
    colors: ["#102b42", "#158ab0", "#72e7ff"],
    wallpaper: "theme-wallpapers/blueprint.webp",
  },
  {
    id: "terminal",
    label: "终端墨绿",
    description: "炭黑终端与荧光绿状态色，适合代码和调试任务。",
    colors: ["#0a1710", "#3b8d5b", "#b7ff83"],
    wallpaper: "theme-wallpapers/terminal.webp",
  },
  {
    id: "industrial",
    label: "工业赤铜",
    description: "石墨金属与哑光赤铜，适合硬件、制造和运营工作。",
    colors: ["#211813", "#c57442", "#ffc18f"],
    wallpaper: "theme-wallpapers/industrial.webp",
  },
  {
    id: "titanium",
    label: "钛银冷蓝",
    description: "冷钛银与钴蓝测量线，适合设计系统和高密度工具界面。",
    colors: ["#eef4fa", "#5c9bd8", "#173c6d"],
    wallpaper: "theme-wallpapers/titanium.webp",
  },
];

const BORDER_PRESET_OPTIONS = [
  {
    id: "integrated",
    label: "整合分区",
    description: "共享外框与分隔线，减少重复卡片边界。",
  },
  {
    id: "cards",
    label: "独立卡片",
    description: "保留当前圆角卡片效果，每个区域独立成框。",
  },
];

function publicAssetUrl(relativePath) {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.endsWith("/") ? base : `${base}/`}${relativePath.replace(/^\/+/, "")}`;
}

function HelpTip({ children }) {
  const tooltipId = useId();
  return (
    <span className="help-tip" tabIndex={0} aria-describedby={tooltipId}>
      <CircleHelp size={14} aria-hidden="true" />
      <span className="help-tip-content" id={tooltipId} role="tooltip">
        {children}
      </span>
    </span>
  );
}

const TASK_NAMES = {
  new: "从零构建",
  modify: "现有项目调整",
  bug: "缺陷修复",
  feature: "功能扩展",
  redesign: "界面重构",
};

const OUTPUT_SECTIONS = [
  { id: "prompt", label: "提示词", icon: TerminalSquare },
  { id: "assets", label: "交付资料", icon: Layers3 },
];

const PROMPT_FORMATS = [
  { id: "prompt", label: "执行版", icon: TerminalSquare },
  { id: "staged", label: "分步版", icon: Layers3 },
  { id: "concise", label: "精简版", icon: Zap },
];

const ASSET_TYPES = [
  { id: "spec", label: "需求规格", icon: FileCode2 },
  { id: "checklist", label: "验收清单", icon: CheckCircle2 },
];

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeAppearance(value = {}) {
  const wallpaperDim = Number(value.wallpaperDim);
  const requestedTheme = LEGACY_THEME_MAP[value.theme] || value.theme;
  const borderPreset = BORDER_PRESET_OPTIONS.some((option) => option.id === value.borderPreset)
    ? value.borderPreset
    : DEFAULT_APPEARANCE.borderPreset;
  return {
    ...DEFAULT_APPEARANCE,
    ...value,
    theme: THEME_OPTIONS.some((theme) => theme.id === requestedTheme)
      ? requestedTheme
      : DEFAULT_APPEARANCE.theme,
    borderPreset,
    fieldOpacity: Math.max(15, Math.min(100, Number(value.fieldOpacity) || 88)),
    wallpaperDim: Math.max(
      0,
      Math.min(75, Number.isFinite(wallpaperDim) ? wallpaperDim : DEFAULT_APPEARANCE.wallpaperDim),
    ),
  };
}

function normalizeHistorySettings(value = {}) {
  const limit = Number(value.limit);
  return {
    enabled: value.enabled !== false,
    limit: [20, 50, 100, 200].includes(limit) ? limit : DEFAULT_HISTORY_SETTINGS.limit,
  };
}

function persistedSettings({
  providerId,
  providerConfigs,
  autoCheckUpdates,
  appearance,
  historySettings,
  creationMode,
  contentScene,
  artifactType,
  contentTarget,
}) {
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    providerId,
    providerConfigs: Object.fromEntries(
      Object.entries(providerConfigs).map(([id, config]) => [
        id,
        { ...config, apiKey: config.persistApiKey ? config.apiKey : "" },
      ]),
    ),
    autoCheckUpdates,
    appearance,
    history: historySettings,
    creation: {
      mode: creationMode,
      scene: contentScene,
      artifact: artifactType,
      target: contentTarget,
    },
  };
}

function makeDefaultConfigs() {
  return Object.fromEntries(
    PROVIDER_PRESETS.map((provider) => [
      provider.id,
      {
        providerId: provider.id,
        kind: provider.kind,
        baseUrl: provider.baseUrl || "",
        model: provider.model || "",
        apiKey: provider.apiKey || "",
      },
    ]),
  );
}

function formatDate(value) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return `今天 ${date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
  }
  return date.toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRiskIcon(level) {
  if (level === "high") return CircleAlert;
  if (level === "low") return CheckCircle2;
  return Gauge;
}

function BrandMark({ compact = false }) {
  return (
    <span className={`brand-mark ${compact ? "is-compact" : ""}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function ScoreRing({ score, size = "large", label = "需求完整度" }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score || 0)));
  return (
    <div
      className={`score-ring score-ring-${size}`}
      style={{ "--score-angle": `${safeScore * 3.6}deg` }}
      aria-label={`${label} ${safeScore} 分`}
    >
      <div className="score-ring-inner">
        <strong>{safeScore}</strong>
        <span>/ 100</span>
      </div>
    </div>
  );
}

function DimensionBars({ dimensions, compact = false }) {
  return (
    <div className={`dimension-list ${compact ? "is-compact" : ""}`}>
      {dimensions.map((dimension) => (
        <div className="dimension-row" key={dimension.key || dimension.label}>
          <div className="dimension-label">
            <span>{dimension.label}</span>
            <b>{Math.round(dimension.value)}</b>
          </div>
          <div className="dimension-track">
            <span style={{ width: `${Math.max(4, Math.min(100, dimension.value))}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ScoreOverview({ score, dimensions, caption, status, description, compact = false }) {
  return (
    <>
      <div className={`live-score ${compact ? "is-compact" : ""}`}>
        <ScoreRing score={score} size={compact ? "medium" : "large"} label={caption} />
        <div>
          <span className="score-caption">{caption}</span>
          <strong>{status}</strong>
          <p>{description}</p>
        </div>
      </div>
      <DimensionBars dimensions={dimensions} compact={compact} />
    </>
  );
}

function EmptyInspector() {
  return (
    <aside className="inspector-card inspector-empty">
      <div className="inspector-topline">
        <span className="section-kicker">INSTRUCTION HEALTH</span>
        <span className="live-dot">实时</span>
      </div>
      <div className="empty-radar" aria-hidden="true">
        <span className="radar-orbit orbit-one" />
        <span className="radar-orbit orbit-two" />
        <span className="radar-orbit orbit-three" />
        <WandSparkles size={28} strokeWidth={1.6} />
      </div>
      <h3>好指令，从补齐上下文开始。</h3>
      <p>输入想法后，这里会实时检查目标、受众、结构、约束和验收标准。</p>
      <div className="inspector-promises">
        <span><Check size={14} /> 发现隐含需求</span>
        <span><Check size={14} /> 生成关键追问</span>
        <span><Check size={14} /> 排除模糊表述</span>
      </div>
    </aside>
  );
}

function LiveInspector({ preview }) {
  if (!preview) return <EmptyInspector />;
  return (
    <aside className="inspector-card">
      <div className="inspector-topline">
        <span className="section-kicker">INSTRUCTION HEALTH</span>
        <span className="live-dot">实时</span>
      </div>
      <ScoreOverview
        score={preview.score}
        dimensions={preview.dimensions}
        caption={preview.compileKind === "content" ? "内容完整度" : "需求完整度"}
        status={
          preview.score >= 78 ? "可以开始执行" : preview.score >= 60 ? "接近可用" : "还缺少关键线索"
        }
        description={preview.compileKind === "content" ? "随场景与资料实时更新" : "随输入与补充实时更新"}
      />
      <div className="gap-block">
        <div className="gap-title">
          <span>建议补齐</span>
          <b>{preview.questions.length}</b>
        </div>
        {preview.questions.length ? (
          preview.questions.map((item) => (
            <div className="gap-row" key={item.id}>
              <span>{String(preview.questions.indexOf(item) + 1).padStart(2, "0")}</span>
              <p>{item.question}</p>
            </div>
          ))
        ) : (
          <div className="gap-complete">
            <CheckCircle2 size={17} />
            关键信息已经齐备
          </div>
        )}
      </div>
      <p className="privacy-note">
        <ShieldCheck size={14} />
        本地模式不会上传你的需求
      </p>
    </aside>
  );
}

function FunctionDrawer({
  open,
  onClose,
  creationMode,
  setCreationMode,
  taskType,
  setTaskType,
  targetTool,
  setTargetTool,
  contentScene,
  setContentScene,
  artifactType,
  setArtifactType,
  contentTarget,
  setContentTarget,
}) {
  if (!open) return null;
  const mode = getModePreset(creationMode);
  const artifact = getArtifactPreset(artifactType);
  const scenes = creationMode === "code" ? [] : getContentScenes(creationMode);

  return (
    <div className="drawer-layer" role="presentation">
      <button type="button" className="drawer-backdrop" aria-label="关闭功能选择" onClick={onClose} />
      <aside
        className="function-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="function-drawer-title"
      >
        <div className="drawer-head">
          <div>
            <span className="section-kicker">WHAT DO YOU WANT TO CREATE</span>
            <h2 id="function-drawer-title">选择功能</h2>
          </div>
          <button type="button" className="icon-button" aria-label="关闭" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <div className="drawer-scroll function-drawer-scroll">
          <section className="settings-section">
            <div className="settings-label">
              <span>工作类型</span>
              <small>当前：{mode.name}</small>
            </div>
            <div className="creation-mode-grid">
              {CREATION_MODES.map((item) => (
                <button
                  type="button"
                  className={creationMode === item.id ? "is-selected" : ""}
                  key={item.id}
                  onClick={() => {
                    setCreationMode(item.id);
                    setContentScene("auto");
                  }}
                >
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                  {creationMode === item.id && <Check size={15} />}
                </button>
              ))}
            </div>
          </section>

          {creationMode === "code" ? (
            <>
              <section className="settings-section">
                <div className="settings-label">
                  <span>开发任务</span>
                  <small>自动识别适合不确定时使用</small>
                </div>
                <div className="function-option-grid">
                  {TASK_PRESETS.map((task) => (
                    <button
                      type="button"
                      className={taskType === task.id ? "is-selected" : ""}
                      key={task.id}
                      onClick={() => setTaskType(task.id)}
                    >
                      {task.name}
                    </button>
                  ))}
                </div>
              </section>
              <section className="settings-section">
                <label className="form-field">
                  <span>交给哪个编程工具</span>
                  <select value={targetTool} onChange={(event) => setTargetTool(event.target.value)}>
                    {TOOL_PRESETS.map((tool) => (
                      <option value={tool.id} key={tool.id}>{tool.name} · {tool.note}</option>
                    ))}
                  </select>
                </label>
              </section>
            </>
          ) : (
            <>
              <section className="settings-section">
                <div className="settings-label">
                  <span>具体场景</span>
                  <small>可以保持自动判断</small>
                </div>
                <div className="function-option-grid">
                  {scenes.map((scene) => (
                    <button
                      type="button"
                      className={contentScene === scene.id ? "is-selected" : ""}
                      key={scene.id}
                      onClick={() => setContentScene(scene.id)}
                    >
                      {scene.name}
                    </button>
                  ))}
                </div>
              </section>

              <section className="settings-section">
                <div className="settings-label">
                  <span>产出格式</span>
                  <small>生成提示词与结构，不直接生成二进制文件</small>
                </div>
                <div className="artifact-option-grid">
                  {ARTIFACT_PRESETS.map((item) => (
                    <button
                      type="button"
                      className={artifactType === item.id ? "is-selected" : ""}
                      key={item.id}
                      onClick={() => setArtifactType(item.id)}
                    >
                      <span>{item.shortName}</span>
                      <small>{item.name}</small>
                    </button>
                  ))}
                </div>
              </section>

              <section className="settings-section">
                <label className="form-field">
                  <span>目标 AI 或办公工具</span>
                  <select
                    value={contentTarget}
                    onChange={(event) => setContentTarget(event.target.value)}
                  >
                    {CONTENT_TARGETS.map((target) => (
                      <option value={target.id} key={target.id}>{target.name}</option>
                    ))}
                  </select>
                </label>
              </section>
            </>
          )}

          <div className="function-drawer-note">
            <Sparkles size={16} />
            <p>
              当前选择：{mode.name}
              {creationMode === "code" ? ` · ${TASK_PRESETS.find((item) => item.id === taskType)?.name}` : ` · ${artifact.name}`}
            </p>
          </div>
        </div>

        <div className="drawer-footer">
          <span className="function-drawer-summary">
            {creationMode === "code"
              ? `交给 ${TOOL_PRESETS.find((item) => item.id === targetTool)?.name}`
              : `${getContentTarget(contentTarget).name} · ${artifact.name}`}
          </span>
          <button type="button" className="primary-action" onClick={onClose}>
            完成
          </button>
        </div>
      </aside>
    </div>
  );
}

function Composer({
  idea,
  setIdea,
  creationMode,
  taskType,
  targetTool,
  contentScene,
  artifactType,
  contentTarget,
  onOpenFunctionDrawer,
  preview,
  provider,
  onCompile,
  isCompiling,
}) {
  const textareaRef = useRef(null);
  const mode = getModePreset(creationMode);
  const artifact = getArtifactPreset(artifactType);
  const examples = creationMode === "code" ? EXAMPLE_IDEAS : CONTENT_EXAMPLES[creationMode] || [];
  const sceneName =
    creationMode === "code"
      ? TASK_PRESETS.find((item) => item.id === taskType)?.name
      : getContentScenes(creationMode).find((item) => item.id === contentScene)?.name;
  const targetName =
    creationMode === "code"
      ? TOOL_PRESETS.find((item) => item.id === targetTool)?.name
      : getContentTarget(contentTarget).name;
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  return (
    <section className="composer-card">
      <div className="composer-heading">
        <div>
          <span className="section-kicker">01 / DEFINE THE INTENT</span>
          <h2>{creationMode === "code" ? "你想做出什么？" : "你想生成什么内容？"}</h2>
          <p>直接用日常语言描述，功能与格式可以在抽屉里调整。</p>
        </div>
        <div className="character-count">{idea.trim().length} 字</div>
      </div>

      <div className="intent-editor">
        <button type="button" className="function-trigger" onClick={onOpenFunctionDrawer}>
          <span className="function-trigger-icon"><SlidersHorizontal size={18} /></span>
          <span className="function-trigger-copy">
            <small>当前功能</small>
            <strong>
              {mode.name}
              {creationMode === "code" ? ` · ${sceneName || "自动识别"}` : ` · ${artifact.name}`}
            </strong>
          </span>
          <span className="function-trigger-meta">
            {creationMode === "code" ? targetName : `${sceneName || "自动判断"} · ${targetName}`}
          </span>
          <ChevronDown size={16} />
        </button>

        <div className="idea-field">
          <textarea
            ref={textareaRef}
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder={
              creationMode === "code"
                ? "例如：我想做一个记录每天喝水的小程序，界面清爽一点，喝完可以打卡，最好每天能提醒我……"
                : `例如：${examples[0] || "描述你希望生成的内容、受众和已知资料……"}`
            }
            rows={7}
            maxLength={3000}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                onCompile();
              }
            }}
          />
          {!idea && (
            <div className="idea-prompt-decoration" aria-hidden="true">
              <span>想法</span>
              <ArrowRight size={20} />
              <span>可执行指令</span>
            </div>
          )}
        </div>
      </div>

      <div className="example-row">
        <span>试试：</span>
        {examples.map((example, index) => (
          <button type="button" key={example} onClick={() => setIdea(example)}>
            {creationMode === "code"
              ? ["日常打卡", "后台功能", "修复页面"][index]
              : example.slice(0, 8)}
          </button>
        ))}
      </div>

      <div className="composer-controls">
        <div className="provider-control" title="在顶部“模型”入口中配置">
          <span className={`provider-status-dot ${provider.kind === "local" ? "is-local" : ""}`} />
          {provider.kind === "local" ? "本地编译" : provider.model || "配置模型"}
          <Settings2 size={14} aria-hidden="true" />
        </div>

        <button
          type="button"
          className="compile-button"
          onClick={onCompile}
          disabled={isCompiling}
        >
          {isCompiling ? (
            <>
              <LoaderCircle size={18} className="spin" />
              正在编译
            </>
          ) : (
            <>
              <Sparkles size={18} />
              编译提示词
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </div>
      <div className="composer-footnote">
        <span><span className="inline-dot" /> {preview?.questions.length || 0} 个建议追问</span>
        <span>⌘ / Ctrl + Enter 快速编译</span>
      </div>
    </section>
  );
}

function IntroView({
  idea,
  setIdea,
  creationMode,
  taskType,
  targetTool,
  contentScene,
  artifactType,
  contentTarget,
  onOpenFunctionDrawer,
  preview,
  provider,
  onCompile,
  isCompiling,
}) {
  return (
    <main className="intro-main">
      <section className="intro-heading">
        <div>
          <span className="eyebrow"><span /> VIBE CODING, WITHOUT GUESSWORK</span>
          <h1>
            把模糊想法，
            <br />
            变成<span>能落地的开发指令。</span>
          </h1>
        </div>
        <p>
          不只是润色一句话。言构会拆出目标、上下文、边界与验收标准，
          <br className="desktop-only" />
          让 AI 编程工具少猜一点，多做对一点。
        </p>
      </section>

      <div className="composer-layout">
        <Composer
          idea={idea}
          setIdea={setIdea}
          creationMode={creationMode}
          taskType={taskType}
          targetTool={targetTool}
          contentScene={contentScene}
          artifactType={artifactType}
          contentTarget={contentTarget}
          onOpenFunctionDrawer={onOpenFunctionDrawer}
          preview={preview}
          provider={provider}
          onCompile={onCompile}
          isCompiling={isCompiling}
        />
        <LiveInspector preview={preview} />
      </div>
    </main>
  );
}

function RiskList({ risks }) {
  if (!risks?.length) return null;
  return (
    <div className="risk-list">
      {risks.map((risk, index) => {
        const Icon = getRiskIcon(risk.level);
        return (
          <div className={`risk-item risk-${risk.level}`} key={`${risk.text}-${index}`}>
            <Icon size={16} />
            <p>{risk.text}</p>
          </div>
        );
      })}
    </div>
  );
}

function ResultInspector({
  result,
  answers,
  setAnswers,
  onRecompile,
  isCompiling,
}) {
  const [issuesOpen, setIssuesOpen] = useState(true);
  const questions = result.questions || [];
  const risks = result.risks || [];
  const changedAnswers = Object.values(answers).some(Boolean);

  return (
    <aside className="result-inspector">
      <div className="result-score-card">
        <div className="inspector-topline">
          <span className="section-kicker">EXECUTION READINESS</span>
          <span className={`result-mode-badge ${result.mode === "ai" ? "is-ai" : ""}`}>
            {result.mode === "ai" ? <Sparkles size={12} /> : <ShieldCheck size={12} />}
            {result.mode === "ai" ? "AI 增强" : "本地编译"}
          </span>
        </div>
        <ScoreOverview
          score={result.score}
          dimensions={result.dimensions}
          caption={result.compileKind === "content" ? "内容完整度" : "需求完整度"}
          status={result.score >= 80 ? "可以开始执行" : "建议补充后执行"}
          description={result.summary}
          compact
        />
      </div>

      <div className="result-side-card">
        <button
          type="button"
          className="side-card-toggle"
          onClick={() => setIssuesOpen((value) => !value)}
          aria-expanded={issuesOpen}
        >
          <span><WandSparkles size={16} /> 待处理问题</span>
          <span className="question-count">{questions.length + risks.length}</span>
          <ChevronDown size={16} className={issuesOpen ? "is-open" : ""} />
        </button>
        {issuesOpen && (
          <div className="question-list">
            {questions.length ? (
              <>
                <p className="side-card-help">回答后重新编译，提示词会吸收这些上下文。</p>
                {questions.map((item, index) => (
                  <div className="question-card" key={item.id || index}>
                    <label htmlFor={`question-${item.id || index}`}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      {item.question}
                    </label>
                    <p>{item.reason}</p>
                    {!!item.options?.length && (
                      <div className="question-options">
                        {item.options.map((option) => (
                          <button
                            type="button"
                            className={answers[item.id] === option ? "is-selected" : ""}
                            key={option}
                            onClick={() =>
                              setAnswers((current) => ({ ...current, [item.id]: option }))
                            }
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                    <input
                      id={`question-${item.id || index}`}
                      value={answers[item.id] || ""}
                      onChange={(event) =>
                        setAnswers((current) => ({
                          ...current,
                          [item.id]: event.target.value,
                        }))
                      }
                      placeholder="也可以输入更具体的答案…"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  className="recompile-button"
                  onClick={onRecompile}
                  disabled={isCompiling}
                >
                  {isCompiling ? <LoaderCircle size={16} className="spin" /> : <RotateCw size={16} />}
                  {changedAnswers ? "应用补充并重新编译" : "带补充信息重新编译"}
                </button>
              </>
            ) : (
              <div className="all-clear">
                <CheckCircle2 size={22} />
                <strong>关键信息已齐备</strong>
                <p>现在可以直接把提示词交给编程智能体。</p>
              </div>
            )}
            {risks.length > 0 && (
              <div className="risk-subsection">
                <div className="risk-subsection-title">
                  <CircleAlert size={14} />
                  风险提醒
                </div>
                <RiskList risks={risks} />
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

function ResultView({
  result,
  idea,
  answers,
  setAnswers,
  onRecompile,
  onBack,
  onCopy,
  onDownload,
  isCompiling,
  provider,
}) {
  const [activeSection, setActiveSection] = useState("prompt");
  const [promptFormat, setPromptFormat] = useState("prompt");
  const [assetType, setAssetType] = useState("spec");
  const [wrapped, setWrapped] = useState(false);
  const activeTab = activeSection === "prompt" ? promptFormat : assetType;
  const currentText = getPromptForTab(result, activeTab);

  return (
    <main className="result-main">
      <div className="result-topbar">
        <button type="button" className="back-button" onClick={onBack}>
          <ArrowLeft size={16} />
          修改需求
        </button>
        <div className="result-title-block">
          <span className="section-kicker">COMPILED BRIEF</span>
          <div>
            <h1>{result.title}</h1>
            <span>
              {result.categoryLabel ||
                TASK_NAMES[result.requirement?.taskType] ||
                "开发任务"}
            </span>
          </div>
        </div>
        <div className="result-actions">
          <button type="button" className="secondary-action" onClick={() => setWrapped((value) => !value)}>
            <Menu size={16} />
            {wrapped ? "不换行" : "自动换行"}
          </button>
          <button type="button" className="secondary-action" onClick={() => onDownload(currentText, activeTab)}>
            <Download size={16} />
            导出
          </button>
          <button type="button" className="primary-action" onClick={() => onCopy(currentText)}>
            <Copy size={16} />
            复制提示词
          </button>
        </div>
      </div>

      <div className="result-layout">
        <section className="prompt-panel">
          <div className="prompt-panel-head">
            <div className="prompt-tabs" role="tablist" aria-label="输出格式">
              {OUTPUT_SECTIONS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeSection === tab.id}
                    className={activeSection === tab.id ? "is-active" : ""}
                    key={tab.id}
                    onClick={() => setActiveSection(tab.id)}
                  >
                    <Icon size={15} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <div className="prompt-meta">
              <span><span className="inline-dot" /> {currentText.split(/\s+/).length} tokens 约</span>
              <span>Markdown</span>
            </div>
          </div>

          <div className="output-subtabs" role="tablist" aria-label="输出子类型">
            {(activeSection === "prompt" ? PROMPT_FORMATS : ASSET_TYPES).map((option) => {
              const Icon = option.icon;
              const selected = activeTab === option.id;
              return (
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={selected ? "is-active" : ""}
                  key={option.id}
                  onClick={() =>
                    activeSection === "prompt"
                      ? setPromptFormat(option.id)
                      : setAssetType(option.id)
                  }
                >
                  <Icon size={14} />
                  {option.label}
                </button>
              );
            })}
          </div>

          {result.mode === "local" && provider.kind !== "local" && (
            <div className="ai-fallback-note">
              <Sparkles size={16} />
              <span>当前展示本地编译结果，模型增强可继续在右侧补充后重试。</span>
            </div>
          )}

          <div className={`prompt-document ${wrapped ? "is-wrapped" : ""}`}>
            <div className="prompt-gutter" aria-hidden="true">
              {currentText.split("\n").map((_, index) => (
                <span key={index}>{String(index + 1).padStart(2, "0")}</span>
              ))}
            </div>
            <pre>{currentText}</pre>
          </div>

          <div className="prompt-footer">
            <div>
              <ShieldCheck size={16} />
              <span>
                编译来源：{result.mode === "ai" ? `${result.provider || "AI"} / ${result.model || "模型"}` : "本地规则引擎"}
              </span>
            </div>
            <span>原始需求：{idea.slice(0, 42)}{idea.length > 42 ? "…" : ""}</span>
          </div>
        </section>

        <ResultInspector
          result={result}
          answers={answers}
          setAnswers={setAnswers}
          onRecompile={onRecompile}
          isCompiling={isCompiling}
        />
      </div>
    </main>
  );
}

function AppearanceSettingsPanel({
  appearance,
  onChange,
  wallpaperUrl,
  wallpaperBusy,
  onSelectWallpaper,
  onClearWallpaper,
}) {
  return (
    <div className="appearance-settings">
      <section className="settings-section">
        <div className="settings-label">
          <span className="settings-label-copy">
            显示模式
            <HelpTip>跟随系统时，会根据设备的明暗模式自动切换。</HelpTip>
          </span>
        </div>
        <div className="appearance-segmented appearance-mode-options">
          {[
            { id: "system", label: "跟随系统", icon: SlidersHorizontal },
            { id: "light", label: "白天", icon: Sun },
            { id: "dark", label: "夜晚", icon: Moon },
          ].map((option) => {
            const Icon = option.icon;
            return (
              <button
                type="button"
                className={appearance.mode === option.id ? "is-selected" : ""}
                key={option.id}
                onClick={() => onChange("mode", option.id)}
              >
                <Icon size={15} />
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-label">
          <span className="settings-label-copy">
            边框布局
            <HelpTip>整合分区会合并外框并使用分隔线；独立卡片保留每个区域的完整边界。</HelpTip>
          </span>
        </div>
        <div className="appearance-segmented border-preset-options">
          {BORDER_PRESET_OPTIONS.map((option) => (
            <button
              type="button"
              className={appearance.borderPreset === option.id ? "is-selected" : ""}
              key={option.id}
              onClick={() => onChange("borderPreset", option.id)}
              aria-pressed={appearance.borderPreset === option.id}
              title={option.description}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-label">
          <span className="settings-label-copy">
            预设主题
            <HelpTip>主题会同步调整配色、背景纹理与文字对比度。</HelpTip>
          </span>
        </div>
        <div className="theme-preset-grid">
          {THEME_OPTIONS.map((theme) => (
            <button
              type="button"
              className={`theme-preset ${appearance.theme === theme.id ? "is-selected" : ""}`}
              key={theme.id}
              onClick={() => onChange("theme", theme.id)}
              aria-pressed={appearance.theme === theme.id}
              aria-label={`${theme.label}：${theme.description}`}
              title={theme.description}
              data-theme-id={theme.id}
              style={
                theme.wallpaper
                  ? { "--theme-preview": `url("${publicAssetUrl(theme.wallpaper)}")` }
                  : undefined
              }
            >
              <span className="theme-swatches">
                {theme.colors.map((color) => (
                  <i key={color} style={{ background: color }} />
                ))}
              </span>
              <strong>{theme.label}</strong>
              {appearance.theme === theme.id && <Check size={14} />}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <div className="settings-label">
          <span className="settings-label-copy">
            字体大小
            <HelpTip>只缩放文字，不改变卡片与表单控件的间距。</HelpTip>
          </span>
        </div>
        <div className="appearance-segmented">
          {FONT_SCALE_OPTIONS.map((option) => (
            <button
              type="button"
              className={appearance.fontScale === option.id ? "is-selected" : ""}
              key={option.id}
              onClick={() => onChange("fontScale", option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-section">
        <label className="range-setting">
          <span>
            <strong className="settings-label-copy">
              文本框不透明度
              <HelpTip>只影响输入框背景的透明度，文字始终保持清晰。</HelpTip>
            </strong>
          </span>
          <b>{appearance.fieldOpacity}%</b>
          <input
            type="range"
            min="15"
            max="100"
            step="1"
            value={appearance.fieldOpacity}
            onChange={(event) => onChange("fieldOpacity", Number(event.target.value))}
          />
        </label>
      </section>

      <section className="wallpaper-settings-card">
        <div className="wallpaper-settings-head">
          <span className="wallpaper-preview" style={wallpaperUrl ? { backgroundImage: `url("${wallpaperUrl}")` } : undefined}>
            {!wallpaperUrl && <ImagePlus size={22} />}
          </span>
          <div>
            <strong className="settings-label-copy">
              自定义壁纸
              <HelpTip>支持 PNG、JPG 和 WebP，文件上限 12 MB；启用后会覆盖主题壁纸。</HelpTip>
            </strong>
          </div>
          <label className="compact-toggle">
            <input
              type="checkbox"
              checked={appearance.wallpaperEnabled}
              onChange={(event) => onChange("wallpaperEnabled", event.target.checked)}
              disabled={!wallpaperUrl}
            />
            <span>启用</span>
          </label>
        </div>
        <div className="wallpaper-actions">
          <button type="button" onClick={onSelectWallpaper} disabled={wallpaperBusy}>
            {wallpaperBusy ? <LoaderCircle size={15} className="spin" /> : <ImagePlus size={15} />}
            {wallpaperUrl ? "更换壁纸" : "选择壁纸"}
          </button>
          {wallpaperUrl && (
            <button type="button" className="is-danger" onClick={onClearWallpaper}>
              <Trash2 size={15} />
              移除
            </button>
          )}
        </div>
        {wallpaperUrl && (
          <div className="wallpaper-tuning">
            <label>
              <span>填充方式</span>
              <select
                value={appearance.wallpaperFit}
                onChange={(event) => onChange("wallpaperFit", event.target.value)}
              >
                <option value="cover">铺满裁切</option>
                <option value="contain">完整显示</option>
                <option value="center">居中显示</option>
              </select>
            </label>
            <label>
              <span>暗化遮罩 {appearance.wallpaperDim}%</span>
              <input
                type="range"
                min="0"
                max="75"
                step="1"
                value={appearance.wallpaperDim}
                onChange={(event) => onChange("wallpaperDim", Number(event.target.value))}
              />
            </label>
          </div>
        )}
      </section>
    </div>
  );
}

function DataSettingsPanel({
  historySettings,
  onChange,
  historyCount,
  onClearHistory,
  onExportData,
  onImportData,
}) {
  const fileInput = useRef(null);
  return (
    <div className="data-settings">
      <div className="data-summary-card">
        <span className="data-summary-icon"><Database size={20} /></span>
        <div>
          <strong>本地记录</strong>
          <p>历史与设置仅保存在当前设备，版本更新不会清空。</p>
        </div>
        <b>{historyCount} 条</b>
      </div>

      <section className="settings-section">
        <label className="toggle-row data-toggle-row">
          <input
            type="checkbox"
            checked={historySettings.enabled}
            onChange={(event) => onChange("enabled", event.target.checked)}
          />
          <span>
            <strong>保存新的编译记录</strong>
            <small>关闭后停止新增记录，已有记录不会自动删除</small>
          </span>
        </label>
      </section>

      <section className="settings-section">
        <label className="form-field">
          <span>最多保留记录</span>
          <select
            value={historySettings.limit}
            onChange={(event) => onChange("limit", Number(event.target.value))}
          >
            {[20, 50, 100, 200].map((limit) => (
              <option value={limit} key={limit}>{limit} 条</option>
            ))}
          </select>
          <small className="field-hint">降低上限时会删除超出部分，操作前会再次确认。</small>
        </label>
      </section>

      <section className="settings-section data-backup-section">
        <div className="settings-label">
          <span>备份与恢复</span>
          <small>JSON 不包含 API 密钥</small>
        </div>
        <div className="data-action-grid">
          <button type="button" onClick={onExportData}>
            <Download size={16} />
            导出数据
          </button>
          <button type="button" onClick={() => fileInput.current?.click()}>
            <Upload size={16} />
            导入数据
          </button>
        </div>
        <input
          ref={fileInput}
          className="visually-hidden"
          type="file"
          accept="application/json,.json"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onImportData(file);
            event.target.value = "";
          }}
        />
      </section>

      <section className="settings-section data-danger-zone">
        <div>
          <strong>删除全部历史</strong>
          <p>删除后无法恢复，但不会影响模型设置与个性化配置。</p>
        </div>
        <button type="button" onClick={onClearHistory} disabled={!historyCount}>
          <Trash2 size={15} />
          清空记录
        </button>
      </section>
    </div>
  );
}

function SettingsDrawer({
  open,
  onClose,
  providerId,
  setProviderId,
  providerState,
  setProviderConfig,
  provider,
  onTest,
  testing,
  testResult,
  setTestResult,
  appInfo,
  updateState,
  autoCheckUpdates,
  setAutoCheckUpdates,
  onCheckUpdates,
  onShowUpdate,
  appearance,
  setAppearance,
  wallpaperUrl,
  wallpaperBusy,
  onSelectWallpaper,
  onClearWallpaper,
  historySettings,
  setHistorySettings,
  historyCount,
  onClearHistory,
  onExportData,
  onImportData,
}) {
  const [showKey, setShowKey] = useState(false);
  const [saveKey, setSaveKey] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState("models");
  const activeProvider = PROVIDER_PRESETS.find((item) => item.id === providerId) || PROVIDER_PRESETS[0];
  const endpointPreview = previewProviderEndpoint(providerState);
  const normalizedEndpoint = isOpenAICompatibleKind(providerState.kind)
    ? normalizeOpenAIEndpoint(providerState.baseUrl, providerState.kind)
    : null;
  const checkingUpdate = updateState?.status === "checking";

  useEffect(() => {
    if (!open) {
      setShowKey(false);
      setTestResult(null);
    }
  }, [open, setTestResult]);

  if (!open) return null;
  return (
    <div className="drawer-layer" role="presentation">
      <button type="button" className="drawer-backdrop" aria-label="关闭设置" onClick={onClose} />
      <aside className="settings-drawer" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div className="drawer-head">
          <div>
            <span className="section-kicker">APP SETTINGS</span>
            <h2 id="settings-title">设置</h2>
          </div>
          <button type="button" className="icon-button" aria-label="关闭" onClick={onClose}>
            <X size={19} />
          </button>
        </div>

        <div className="settings-tabs" role="tablist" aria-label="设置分类">
          {[
            { id: "models", label: "模型", icon: Bot },
            { id: "appearance", label: "个性化", icon: Palette },
            { id: "data", label: "数据", icon: Database },
            { id: "updates", label: "更新", icon: DownloadCloud },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={activeSettingsTab === tab.id}
                className={activeSettingsTab === tab.id ? "is-active" : ""}
                key={tab.id}
                onClick={() => setActiveSettingsTab(tab.id)}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="drawer-scroll">
          {activeSettingsTab === "models" && (
            <>
          <div className="privacy-banner">
            <ShieldCheck size={18} />
            <p>
              Windows 版由本机服务转发；PWA/Android 可使用配置的远端代理。密钥默认只在当前会话生效。
            </p>
          </div>

          <div className="settings-section">
            <div className="settings-label">
              <span>选择模型接口</span>
              <small>{PROVIDER_PRESETS.length} 个预设</small>
            </div>
            <div
              className="provider-grid"
              onPointerMove={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty("--provider-grid-x", `${event.clientX - rect.left}px`);
                event.currentTarget.style.setProperty("--provider-grid-y", `${event.clientY - rect.top}px`);
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.removeProperty("--provider-grid-x");
                event.currentTarget.style.removeProperty("--provider-grid-y");
              }}
            >
              <span className="provider-grid-lines" aria-hidden="true" />
              {PROVIDER_PRESETS.map((item) => (
                <button
                  type="button"
                  className={`provider-card provider-accent-${item.accent} ${
                    providerId === item.id ? "is-selected" : ""
                  }`}
                  key={item.id}
                  onClick={() => setProviderId(item.id)}
                >
                  <span className="provider-card-top">
                    <span className={`provider-logo provider-logo-${item.id}`}>
                      {item.icon ? (
                        <img src={publicAssetUrl(item.icon)} alt="" aria-hidden="true" />
                      ) : (
                        <Braces size={16} aria-hidden="true" />
                      )}
                    </span>
                    {providerId === item.id && <Check size={15} />}
                  </span>
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </div>

          {providerId === "local" ? (
            <div className="local-provider-info">
              <span className="local-provider-icon"><ShieldCheck size={22} /></span>
              <div>
                <strong>本地编译器已启用</strong>
                <p>不需要 API Key。需求解析、结构化提示词、评分和验收清单都在浏览器内完成。</p>
              </div>
            </div>
          ) : (
            <div className="provider-form">
              <div className="settings-section">
                <div className="settings-label">
                  <span>{activeProvider.name} 配置</span>
                  <small>{activeProvider.localOnly ? "本地服务" : "API 代理"}</small>
                </div>
                {isOpenAICompatibleKind(providerState.kind) && (
                  <label className="form-field">
                    <span>接口协议</span>
                    <select
                      value={providerState.kind}
                      onChange={(event) => setProviderConfig("kind", event.target.value)}
                    >
                      <option value="openai-auto">自动兼容（优先 Chat Completions）</option>
                      <option value="openai-chat">Chat Completions</option>
                      <option value="openai-responses">Responses</option>
                    </select>
                  </label>
                )}
                <label className="form-field">
                  <span>接口地址</span>
                  <input
                    value={providerState.baseUrl}
                    onChange={(event) => setProviderConfig("baseUrl", event.target.value)}
                    placeholder="https://api.example.com/v1"
                    spellCheck="false"
                  />
                  <small className="field-hint">
                    支持站点首页、`/v1` Base URL 或完整接口地址，保存时会自动规范化。
                  </small>
                </label>
                <label className="form-field">
                  <span>模型名称</span>
                  <input
                    value={providerState.model}
                    onChange={(event) => setProviderConfig("model", event.target.value)}
                    placeholder="输入服务商提供的模型 ID"
                    spellCheck="false"
                  />
                </label>
                <label className="form-field">
                  <span>API Key</span>
                  <div className="key-input">
                    <KeyRound size={16} />
                    <input
                      type={showKey ? "text" : "password"}
                      value={providerState.apiKey}
                      onChange={(event) => setProviderConfig("apiKey", event.target.value)}
                      placeholder={activeProvider.localOnly ? "本地服务通常可留空" : "输入 API Key"}
                      autoComplete="off"
                      spellCheck="false"
                    />
                    <button type="button" aria-label={showKey ? "隐藏密钥" : "显示密钥"} onClick={() => setShowKey(!showKey)}>
                      {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={saveKey}
                    onChange={(event) => setSaveKey(event.target.checked)}
                  />
                  <span>
                    <strong>在浏览器中记住密钥</strong>
                    <small>仅适合个人设备，不建议公共电脑使用</small>
                  </span>
                </label>
              </div>

              <div className="protocol-note">
                <Layers3 size={17} />
                <span>
                  当前协议：<b>{describeProtocol(providerState.kind)}</b>
                  {endpointPreview && <> · 将请求 <code>{endpointPreview}</code></>}
                </span>
              </div>
              {normalizedEndpoint?.inputChanged && (
                <div className="endpoint-correction">
                  <CheckCircle2 size={15} />
                  Base URL 将自动规范化为 <code>{normalizedEndpoint.baseUrl}</code>
                </div>
              )}

              <button
                type="button"
                className="test-button"
                onClick={() => onTest(saveKey)}
                disabled={testing}
              >
                {testing ? <LoaderCircle size={16} className="spin" /> : <Zap size={16} />}
                {testing ? "正在连接…" : "测试模型连接"}
              </button>
              {testResult && (
                <div className={`test-result ${testResult.ok ? "is-success" : "is-error"}`}>
                  {testResult.ok ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
                  <span>
                    {testResult.message}
                    {testResult.endpoint && <code className="test-endpoint">{testResult.endpoint}</code>}
                  </span>
                </div>
              )}
              {!!testResult?.models?.length && (
                <div className="available-models">
                  <span>选择可用模型</span>
                  <div>
                    {testResult.models.slice(0, 12).map((model) => (
                      <button
                        type="button"
                        className={providerState.model === model ? "is-selected" : ""}
                        key={model}
                        onClick={() => setProviderConfig("model", model)}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
            </>
          )}

          {activeSettingsTab === "appearance" && (
            <AppearanceSettingsPanel
              appearance={appearance}
              onChange={(key, value) => setAppearance((current) => ({ ...current, [key]: value }))}
              wallpaperUrl={wallpaperUrl}
              wallpaperBusy={wallpaperBusy}
              onSelectWallpaper={onSelectWallpaper}
              onClearWallpaper={onClearWallpaper}
            />
          )}

          {activeSettingsTab === "data" && (
            <DataSettingsPanel
              historySettings={historySettings}
              onChange={setHistorySettings}
              historyCount={historyCount}
              onClearHistory={onClearHistory}
              onExportData={onExportData}
              onImportData={onImportData}
            />
          )}

          {activeSettingsTab === "updates" && (
          <section className="update-settings-card" aria-label="应用更新">
            <div className="update-settings-head">
              <span className="update-settings-icon"><DownloadCloud size={18} /></span>
              <div>
                <strong>应用更新</strong>
                <p>
                  当前版本 v{appInfo?.version || __APP_VERSION__} ·{" "}
                  {platformLabel(appInfo?.platform)}
                </p>
              </div>
              <span className={`update-state-dot update-state-${updateState?.status || "idle"}`} />
            </div>
            {updateState?.status === "available" && (
              <div className="update-available-inline">
                <span>发现新版本 v{updateState.latestVersion}</span>
                <button type="button" onClick={onShowUpdate}>
                  查看详情
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
            {updateState?.status === "up-to-date" && (
              <p className="update-message">已是最新版本。</p>
            )}
            {updateState?.status === "error" && (
              <p className="update-message is-error">{updateState.message}</p>
            )}
            <div className="update-settings-actions">
              <label className="toggle-row">
                <input
                  type="checkbox"
                  checked={autoCheckUpdates}
                  onChange={(event) => setAutoCheckUpdates(event.target.checked)}
                  disabled={!window.yangouDesktop}
                />
                <span>
                  <strong>启动时自动检测更新</strong>
                  <small>发现新版本时弹窗询问</small>
                </span>
              </label>
              <button
                type="button"
                className="check-update-button"
                onClick={() => onCheckUpdates(true)}
                disabled={checkingUpdate || !window.yangouDesktop}
              >
                {checkingUpdate ? <LoaderCircle size={15} className="spin" /> : <RefreshCw size={15} />}
                {checkingUpdate ? "检查中" : "检查更新"}
              </button>
            </div>
            {!window.yangouDesktop && (
              <p className="update-message">
                {isNativeAndroid
                  ? "Android 更新将由 Google Play 或签名 APK 提供。"
                  : "在线更新检查仅在 Windows 桌面版可用。"}
              </p>
            )}
          </section>
          )}
        </div>

        <div className="drawer-footer">
          <div>
            <span className={`provider-status-dot ${provider.kind === "local" ? "is-local" : ""}`} />
            <span>
              当前：<strong>{provider.kind === "local" ? "本地编译器" : activeProvider.name}</strong>
            </span>
            <span className="drawer-version">v{appInfo?.version || __APP_VERSION__}</span>
          </div>
          <button type="button" className="primary-action" onClick={onClose}>
            完成
          </button>
        </div>
      </aside>
    </div>
  );
}

function HistoryDrawer({ open, onClose, history, historyEnabled, onRestore, onDelete, onClear }) {
  if (!open) return null;
  return (
    <div className="drawer-layer" role="presentation">
      <button type="button" className="drawer-backdrop" aria-label="关闭历史" onClick={onClose} />
      <aside className="history-drawer" role="dialog" aria-modal="true" aria-labelledby="history-title">
        <div className="drawer-head">
          <div>
            <span className="section-kicker">LOCAL ARCHIVE</span>
            <h2 id="history-title">编译历史</h2>
          </div>
          <button type="button" className="icon-button" aria-label="关闭" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <div className="history-summary">
          <Clock3 size={18} />
          <span>
            {history.length} 条记录，仅保存在当前设备
            {!historyEnabled ? "；自动保存已关闭" : ""}
          </span>
        </div>
        <div className="history-list">
          {history.length ? (
            history.map((item) => (
              <div className="history-item" key={item.id}>
                <button type="button" className="history-main" onClick={() => onRestore(item)}>
                  <span className="history-score">{item.result.score}</span>
                  <span className="history-copy">
                    <strong>{item.result.title}</strong>
                    <small>{item.result.summary}</small>
                    <em>{formatDate(item.createdAt)}</em>
                  </span>
                  <ArrowRight size={17} />
                </button>
                <button
                  type="button"
                  className="history-delete"
                  aria-label="删除记录"
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          ) : (
            <div className="history-empty">
              <History size={30} strokeWidth={1.4} />
              <strong>还没有编译记录</strong>
              <p>完成第一次需求编译后，会出现在这里。</p>
            </div>
          )}
        </div>
        {history.length > 0 && (
          <div className="drawer-footer">
            <button type="button" className="text-danger-button" onClick={onClear}>
              <Trash2 size={15} /> 清空历史
            </button>
            <button type="button" className="secondary-action" onClick={onClose}>关闭</button>
          </div>
        )}
      </aside>
    </div>
  );
}

function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type || "info"}`} role="status">
      {toast.type === "error" ? <CircleAlert size={17} /> : <CheckCircle2 size={17} />}
      <span>{toast.message}</span>
    </div>
  );
}

function UpdateDialog({ open, updateState, onClose, onRetry, onUpdate }) {
  if (!open || !updateState) return null;

  const failed = updateState.status === "error";
  const storage = updateState.storage;
  const storageDelta =
    typeof storage?.deltaBytes === "number"
      ? `${formatByteSize(storage.deltaBytes, { signed: true })}${
          storage.estimated ? "（估算）" : ""
        }`
      : "暂时无法估算";

  return (
    <div className="update-dialog-layer">
      <button
        type="button"
        className="update-dialog-backdrop"
        aria-label={failed ? "关闭更新失败提示" : "稍后更新"}
        onClick={onClose}
      />
      <section
        className={`update-dialog ${failed ? "is-error" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-dialog-title"
      >
        <div className="update-dialog-head">
          <span className="update-dialog-icon">
            {failed ? <CircleAlert size={22} /> : <DownloadCloud size={22} />}
          </span>
          <div>
            <span className="section-kicker">{failed ? "UPDATE CHECK" : "VERSION UPDATE"}</span>
            <h2 id="update-dialog-title">
              {failed ? "检查更新失败" : `发现新版本 v${updateState.latestVersion}`}
            </h2>
          </div>
          <button type="button" className="update-dialog-close" aria-label="关闭" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {failed ? (
          <>
            <p className="update-dialog-error">{updateState.message || "暂时无法连接更新服务。"}</p>
            <p className="update-dialog-hint">
              自动检测失败不会影响本地编辑。你也可以稍后在“模型 → 应用更新”中重新检查。
            </p>
          </>
        ) : (
          <>
            <div className="update-version-route">
              <span>
                <small>当前</small>
                v{updateState.currentVersion}
              </span>
              <ArrowRight size={17} />
              <span className="is-latest">
                <small>最新</small>
                v{updateState.latestVersion}
              </span>
            </div>

            <section className="update-notes" aria-labelledby="update-notes-title">
              <div className="update-notes-head">
                <strong id="update-notes-title">本次更新内容</strong>
                {updateState.publishedAt && (
                  <time dateTime={updateState.publishedAt}>
                    {new Date(updateState.publishedAt).toLocaleDateString("zh-CN")}
                  </time>
                )}
              </div>
              <p>{updateState.notes || "本次更新暂未提供详细改动说明。"}</p>
            </section>

            <section className="update-storage" aria-labelledby="update-storage-title">
              <div className="update-storage-head">
                <span>
                  <HardDrive size={16} />
                  <strong id="update-storage-title">预计磁盘占用</strong>
                </span>
                <b>{storageDelta}</b>
              </div>
              <div className="storage-comparison">
                <div>
                  <small>更新前</small>
                  <strong>{formatByteSize(storage?.currentBytes)}</strong>
                  <span>当前安装目录</span>
                </div>
                <ArrowRight size={17} />
                <div>
                  <small>更新后</small>
                  <strong>{formatByteSize(storage?.estimatedNextBytes)}</strong>
                  <span>{storage?.estimated ? "保守估算" : "预计安装体积"}</span>
                </div>
              </div>
              <p>
                {storage?.installerBytes !== null && storage?.installerBytes !== undefined
                  ? `下载安装包约 ${formatByteSize(storage.installerBytes)}，安装完成后会替换现有应用文件。`
                  : "更新前会打开官方 Release 页面，请确认下载文件与版本号。"}
                {storage?.estimated ? " 当前版本尚未附带精确安装体积，后项为保守估算。" : ""}
              </p>
            </section>
          </>
        )}

        <div className="update-dialog-actions">
          <button type="button" className="update-later-button" onClick={onClose}>
            {failed ? "关闭" : "稍后更新"}
          </button>
          {failed ? (
            <button
              type="button"
              className="update-primary-button"
              onClick={() => {
                onClose();
                onRetry();
              }}
            >
              <RefreshCw size={16} />
              重新检查
            </button>
          ) : (
            <button
              type="button"
              className="update-primary-button"
              onClick={() => onUpdate(updateState.downloadUrl || updateState.releaseUrl)}
            >
              前往官方下载
              <ExternalLink size={15} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [idea, setIdea] = useState("");
  const [taskType, setTaskType] = useState("auto");
  const [targetTool, setTargetTool] = useState("codex");
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [creationMode, setCreationMode] = useState("code");
  const [contentScene, setContentScene] = useState("auto");
  const [artifactType, setArtifactType] = useState("auto");
  const [contentTarget, setContentTarget] = useState("general");
  const [functionDrawerOpen, setFunctionDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [appInfo, setAppInfo] = useState({
    version: __APP_VERSION__,
    platform: "web",
    packaged: false,
  });
  const [updateState, setUpdateState] = useState({ status: "idle" });
  const [autoCheckUpdates, setAutoCheckUpdates] = useState(
    () => localStorage.getItem(STORAGE_KEYS.autoCheckUpdates) !== "false",
  );
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [alwaysOnTop, setAlwaysOnTop] = useState(false);
  const [alwaysOnTopBusy, setAlwaysOnTopBusy] = useState(false);
  const [providerId, setProviderIdState] = useState(
    () => localStorage.getItem(STORAGE_KEYS.providerId) || "local",
  );
  const [providerConfigs, setProviderConfigs] = useState(() => ({
    ...makeDefaultConfigs(),
    ...readStorage(STORAGE_KEYS.providerConfigs, {}),
  }));
  const [history, setHistory] = useState(() => readStorage(STORAGE_KEYS.history, []));
  const [appearance, setAppearance] = useState(() =>
    normalizeAppearance(readStorage(STORAGE_KEYS.userSettings, {}).appearance),
  );
  const [historySettings, setHistorySettings] = useState(() =>
    normalizeHistorySettings(readStorage(STORAGE_KEYS.userSettings, {}).history),
  );
  const [wallpaperUrl, setWallpaperUrl] = useState("");
  const [wallpaperBusy, setWallpaperBusy] = useState(false);
  const [dataReady, setDataReady] = useState(false);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia?.("(prefers-color-scheme: dark)").matches || false,
  );
  const desktopBridgeAvailable = Boolean(window.yangouDesktop);

  const provider = useMemo(
    () => ({
      ...providerConfigs[providerId],
      providerId,
    }),
    [providerConfigs, providerId],
  );

  const providerPreset =
    PROVIDER_PRESETS.find((item) => item.id === providerId) || PROVIDER_PRESETS[0];

  const preview = useMemo(() => {
    if (!idea.trim()) return null;
    if (creationMode !== "code") {
      return compileContentLocally({
        idea,
        domain: creationMode,
        artifact: artifactType,
        scene: contentScene,
        target: contentTarget,
        answers,
      });
    }
    return compileLocally({ idea, taskType, targetTool, answers });
  }, [answers, artifactType, contentScene, contentTarget, creationMode, idea, targetTool, taskType]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    let active = true;
    loadUserData()
      .then((data) => {
        if (!active) return;
        const saved = data.settings || {};
        if (saved.providerId) setProviderIdState(saved.providerId);
        if (saved.providerConfigs) {
          setProviderConfigs((current) => ({
            ...current,
            ...saved.providerConfigs,
          }));
        }
        if (typeof saved.autoCheckUpdates === "boolean") {
          setAutoCheckUpdates(saved.autoCheckUpdates);
        }
        if (saved.appearance) setAppearance(normalizeAppearance(saved.appearance));
        if (saved.history) setHistorySettings(normalizeHistorySettings(saved.history));
        if (CREATION_MODES.some((mode) => mode.id === saved.creation?.mode)) {
          setCreationMode(saved.creation.mode);
        }
        if (typeof saved.creation?.scene === "string") setContentScene(saved.creation.scene);
        if (ARTIFACT_PRESETS.some((artifact) => artifact.id === saved.creation?.artifact)) {
          setArtifactType(saved.creation.artifact);
        }
        if (CONTENT_TARGETS.some((target) => target.id === saved.creation?.target)) {
          setContentTarget(saved.creation.target);
        }
        if (data.historyExists && !data.corrupt && Array.isArray(data.history)) {
          setHistory(
            data.history
              .filter((item) => item?.id && item?.result)
              .slice(0, normalizeHistorySettings(saved.history).limit),
          );
        } else if (Array.isArray(data.history) && data.history.length) {
          setHistory(data.history);
        }
        setDataReady(true);
        if (data.recovered) {
          setToast({ type: "info", message: "本地数据已从备份恢复。" });
        } else if (data.corrupt) {
          setToast({ type: "error", message: "本地数据损坏，已使用可用副本启动。" });
        }
      })
      .catch(() => {
        if (active) {
          setDataReady(true);
          setToast({ type: "error", message: "本地数据读取失败，本次将使用临时数据。" });
        }
      });

    loadWallpaper()
      .then((url) => {
        if (active && url) setWallpaperUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.providerId, providerId);
    localStorage.setItem(
      STORAGE_KEYS.providerConfigs,
      JSON.stringify(
        Object.fromEntries(
          Object.entries(providerConfigs).map(([id, config]) => [
            id,
            { ...config, apiKey: config.persistApiKey ? config.apiKey : "" },
          ]),
        ),
      ),
    );
  }, [providerConfigs, providerId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.autoCheckUpdates, String(autoCheckUpdates));
  }, [autoCheckUpdates]);

  useEffect(() => {
    if (!dataReady) return undefined;
    const timeout = window.setTimeout(() => {
      saveUserSettings(
        persistedSettings({
          providerId,
          providerConfigs,
          autoCheckUpdates,
          appearance,
          historySettings,
          creationMode,
          contentScene,
          artifactType,
          contentTarget,
        }),
      ).catch(() => {
        setToast({ type: "error", message: "设置保存失败，请检查本地存储权限。" });
      });
    }, 260);
    return () => window.clearTimeout(timeout);
  }, [
    appearance,
    artifactType,
    autoCheckUpdates,
    contentScene,
    contentTarget,
    creationMode,
    dataReady,
    historySettings,
    providerConfigs,
    providerId,
  ]);

  useEffect(() => {
    if (!dataReady || !historySettings.enabled) return undefined;
    const timeout = window.setTimeout(() => {
      saveHistory(history, historySettings.limit).catch(() => {
        setToast({ type: "error", message: "历史记录保存失败。" });
      });
    }, 260);
    return () => window.clearTimeout(timeout);
  }, [dataReady, history, historySettings.enabled, historySettings.limit]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!media) return undefined;
    const handleChange = (event) => setSystemDark(event.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const fontScale =
      FONT_SCALE_OPTIONS.find((option) => option.id === appearance.fontScale)?.value || 1;
    root.dataset.mode = appearance.mode;
    root.dataset.borderPreset = appearance.borderPreset;
    root.dataset.colorMode =
      appearance.mode === "system" ? (systemDark ? "dark" : "light") : appearance.mode;
    root.dataset.theme = appearance.theme;
    root.style.setProperty("--text-scale", String(fontScale));
    root.style.setProperty("--field-opacity", String(appearance.fieldOpacity / 100));
    const customWallpaperActive = wallpaperUrl && appearance.wallpaperEnabled;
    const selectedTheme = THEME_OPTIONS.find((theme) => theme.id === appearance.theme);
    root.style.setProperty("--wallpaper-image", customWallpaperActive ? `url("${wallpaperUrl}")` : "none");
    root.style.setProperty(
      "--theme-wallpaper-image",
      !customWallpaperActive && selectedTheme?.wallpaper
        ? `url("${publicAssetUrl(selectedTheme.wallpaper)}")`
        : "none",
    );
    root.style.setProperty(
      "--wallpaper-fit",
      appearance.wallpaperFit === "center" ? "auto" : appearance.wallpaperFit,
    );
    root.style.setProperty("--wallpaper-dim", String(appearance.wallpaperDim / 100));
    root.style.setProperty(
      "--wallpaper-overlay-opacity",
      wallpaperUrl && appearance.wallpaperEnabled ? String(appearance.wallpaperDim / 100) : "0",
    );
  }, [appearance, systemDark, wallpaperUrl]);

  useEffect(() => {
    if (!dataReady) return undefined;
    const bridge = window.yangouDesktop;
    if (!bridge) return undefined;

    let active = true;
    let timer;
    bridge
      .getAppInfo()
      .then((info) => {
        if (!active) return;
        setAppInfo(info);
        if (typeof bridge.getAlwaysOnTop === "function") {
          bridge
            .getAlwaysOnTop()
            .then((enabled) => {
              if (active) setAlwaysOnTop(Boolean(enabled));
            })
            .catch(() => {});
        }
        if (autoCheckUpdates) {
          timer = window.setTimeout(() => {
            if (active) checkForUpdates(false);
          }, 800);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [dataReady]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      const button = event.target.closest?.("button");
      if (
        !button ||
        button.disabled ||
        button.classList.contains("drawer-backdrop") ||
        button.classList.contains("update-dialog-backdrop") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.35;
      const ripple = document.createElement("span");
      ripple.className = "button-ripple";
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 520);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  function chooseProvider(id) {
    setProviderIdState(id);
    setTestResult(null);
  }

  function chooseCreationMode(id) {
    setCreationMode(id);
    setContentScene("auto");
    setAnswers({});
  }

  function setProviderConfig(key, value) {
    setProviderConfigs((current) => ({
      ...current,
      [providerId]: {
        ...current[providerId],
        [key]: value,
      },
    }));
    setTestResult(null);
  }

  async function toggleAlwaysOnTop() {
    const bridge = window.yangouDesktop;
    if (!bridge?.setAlwaysOnTop) return;

    setAlwaysOnTopBusy(true);
    try {
      const enabled = await bridge.setAlwaysOnTop(!alwaysOnTop);
      setAlwaysOnTop(Boolean(enabled));
    } catch (error) {
      setToast({
        type: "error",
        message: error.message || "窗口置顶状态切换失败。",
      });
    } finally {
      setAlwaysOnTopBusy(false);
    }
  }

  async function checkForUpdates(manual = false) {
    const bridge = window.yangouDesktop;
    if (!bridge) {
      if (manual) {
        setToast({ type: "info", message: "在线更新检查仅在 Windows 桌面版可用。" });
      }
      return;
    }

    setUpdateState((current) => ({
      ...current,
      status: "checking",
      currentVersion: appInfo.version,
    }));

    try {
      const update = await bridge.checkForUpdates(manual);
      setUpdateState(update);
      if (update.status === "available" || update.status === "error") {
        setUpdateDialogOpen(true);
      }
      if (manual && update.status === "up-to-date") {
        setToast({ type: "success", message: "当前已经是最新版本。" });
      } else if (manual && update.status === "development") {
        setToast({ type: "info", message: update.message });
      }
    } catch (error) {
      const failed = {
        status: "error",
        currentVersion: appInfo.version,
        message: error.message || "更新检查失败。",
      };
      setUpdateState(failed);
      setUpdateDialogOpen(true);
    }
  }

  async function openUpdateRelease(releaseUrl) {
    try {
      await window.yangouDesktop?.openRelease(releaseUrl);
      setUpdateDialogOpen(false);
    } catch (error) {
      setToast({ type: "error", message: error.message || "无法打开更新页面。" });
    }
  }

  async function chooseWallpaper() {
    setWallpaperBusy(true);
    try {
      const url = await selectWallpaper();
      if (url) {
        setWallpaperUrl(url);
        setAppearance((current) => ({ ...current, wallpaperEnabled: true }));
        setToast({ type: "success", message: "壁纸已应用。" });
      }
    } catch (error) {
      setToast({ type: "error", message: error.message || "壁纸导入失败。" });
    } finally {
      setWallpaperBusy(false);
    }
  }

  async function removeWallpaper() {
    try {
      await clearWallpaper();
      setWallpaperUrl("");
      setAppearance((current) => ({ ...current, wallpaperEnabled: false }));
      setToast({ type: "success", message: "壁纸已移除。" });
    } catch (error) {
      setToast({ type: "error", message: error.message || "壁纸移除失败。" });
    }
  }

  function updateHistorySettings(key, value) {
    if (key === "limit" && history.length > value) {
      const confirmed = window.confirm(`将只保留最近 ${value} 条记录，继续吗？`);
      if (!confirmed) return;
      setHistory((current) => current.slice(0, value));
    }
    setHistorySettings((current) => ({ ...current, [key]: value }));
  }

  async function clearHistoryRecords() {
    if (!history.length || !window.confirm("确定删除全部编译历史吗？此操作无法恢复。")) return;
    try {
      await clearPersistedHistory();
      setHistory([]);
      localStorage.removeItem(STORAGE_KEYS.history);
      setToast({ type: "success", message: "全部历史记录已删除。" });
    } catch (error) {
      setToast({ type: "error", message: error.message || "历史记录删除失败。" });
    }
  }

  function exportUserData() {
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      settings: persistedSettings({
        providerId,
        providerConfigs,
        autoCheckUpdates,
        appearance,
        historySettings,
        creationMode,
        contentScene,
        artifactType,
        contentTarget,
      }),
      history,
    };
    payload.settings.providerConfigs = Object.fromEntries(
      Object.entries(payload.settings.providerConfigs).map(([id, config]) => [
        id,
        { ...config, apiKey: "" },
      ]),
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `yangou-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({ type: "success", message: "本地数据已导出。" });
  }

  async function importUserData(file) {
    try {
      const payload = JSON.parse(await file.text());
      if (payload?.schemaVersion !== 1 || !Array.isArray(payload.history)) {
        throw new Error("不是有效的言构备份文件。");
      }
      if (!window.confirm("导入会替换当前历史记录并恢复个性化设置，继续吗？")) return;

      const importedSettings = payload.settings || {};
      const importedHistorySettings = normalizeHistorySettings(importedSettings.history);
      const importedAppearance = normalizeAppearance(importedSettings.appearance);
      const importedHistory = payload.history
        .filter((item) => item?.id && item?.result)
        .slice(0, importedHistorySettings.limit);

      if (importedSettings.providerId) setProviderIdState(importedSettings.providerId);
      if (importedSettings.providerConfigs) {
        setProviderConfigs((current) => ({
          ...current,
          ...Object.fromEntries(
            Object.entries(importedSettings.providerConfigs).map(([id, config]) => [
              id,
              { ...config, apiKey: "" },
            ]),
          ),
        }));
      }
      if (typeof importedSettings.autoCheckUpdates === "boolean") {
        setAutoCheckUpdates(importedSettings.autoCheckUpdates);
      }
      if (CREATION_MODES.some((mode) => mode.id === importedSettings.creation?.mode)) {
        setCreationMode(importedSettings.creation.mode);
      }
      if (typeof importedSettings.creation?.scene === "string") {
        setContentScene(importedSettings.creation.scene);
      }
      if (ARTIFACT_PRESETS.some((artifact) => artifact.id === importedSettings.creation?.artifact)) {
        setArtifactType(importedSettings.creation.artifact);
      }
      if (CONTENT_TARGETS.some((target) => target.id === importedSettings.creation?.target)) {
        setContentTarget(importedSettings.creation.target);
      }
      setAppearance(importedAppearance);
      setHistorySettings(importedHistorySettings);
      setHistory(importedHistory);
      await saveHistory(importedHistory, importedHistorySettings.limit);
      setToast({ type: "success", message: `已导入 ${importedHistory.length} 条记录。` });
    } catch (error) {
      setToast({ type: "error", message: error.message || "备份导入失败。" });
    }
  }

  function addToHistory(compiledResult, sourceIdea, settings) {
    if (!historySettings.enabled) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      idea: sourceIdea,
      taskType: settings.taskType,
      targetTool: settings.targetTool,
      creationMode: settings.creationMode || "code",
      contentScene: settings.contentScene || "auto",
      artifactType: settings.artifactType || "auto",
      contentTarget: settings.contentTarget || "general",
      answers: settings.answers,
      result: compiledResult,
      createdAt: new Date().toISOString(),
    };
    setHistory((current) =>
      [entry, ...current.filter((item) => item.idea !== sourceIdea)].slice(
        0,
        historySettings.limit,
      ),
    );
  }

  async function handleCompile(customAnswers = answers) {
    if (!idea.trim()) {
      setToast({ type: "error", message: "先用一句话描述你想做的东西。" });
      return;
    }

    const localResult =
      creationMode === "code"
        ? compileLocally({ idea, taskType, targetTool, answers: customAnswers })
        : compileContentLocally({
            idea,
            domain: creationMode,
            artifact: artifactType,
            scene: contentScene,
            target: contentTarget,
            answers: customAnswers,
          });
    const historyState = {
      taskType,
      targetTool,
      answers: customAnswers,
      creationMode,
      contentScene,
      artifactType,
      contentTarget,
    };
    setResult(localResult);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (provider.kind === "local") {
      addToHistory(localResult, idea, historyState);
      return;
    }

    setIsCompiling(true);
    setToast({ type: "info", message: "本地版本已就绪，正在调用模型深度编译…" });
    try {
      if (isNativeAndroid && !remoteApiBaseUrl) {
        addToHistory(localResult, idea, historyState);
        setToast({
          type: "info",
          message: "当前版本的 Android 原生模型直连尚未启用，已生成本地结果。",
        });
        return;
      }

      const response = await fetch(apiUrl("/api/generate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea,
          taskType,
          targetTool,
          compileKind: localResult.compileKind || "code",
          contentDomain: creationMode === "code" ? "" : creationMode,
          contentScene,
          contentArtifact: localResult.requirement?.artifact || artifactType,
          answers: customAnswers,
          localDraft: {
            title: localResult.title,
            summary: localResult.summary,
            score: localResult.score,
            prompt: localResult.prompt,
            stagedPrompt: localResult.stagedPrompt,
            checklist: localResult.checklist,
            questions: localResult.questions,
            risks: localResult.risks,
          },
          provider,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "模型编译失败");
      const enhanced = mergeAiResult(localResult, data.result);
      enhanced.provider = providerPreset.name;
      enhanced.model = data.model;
      setResult(enhanced);
      addToHistory(enhanced, idea, historyState);
      setToast({ type: "success", message: `已用 ${providerPreset.name} 完成深度编译。` });
    } catch (error) {
      addToHistory(localResult, idea, historyState);
      setToast({
        type: "error",
        message: `模型连接失败，已保留本地结果：${error.message}`,
      });
    } finally {
      setIsCompiling(false);
    }
  }

  async function testConnection(persistApiKey) {
    setTesting(true);
    setTestResult(null);
    setProviderConfigs((current) => ({
      ...current,
      [providerId]: {
        ...current[providerId],
        persistApiKey,
      },
    }));
    try {
      if (isNativeAndroid && !remoteApiBaseUrl) {
        throw new Error("Android 原生模型连接将在 v0.2.1 启用；当前可使用本地编译模式。");
      }
      const response = await fetch(apiUrl("/api/test"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "连接失败");
      const models = data.result?.models || [];
      const modelAvailable = !models.length || models.includes(provider.model);
      if (data.correctedBaseUrl) {
        setProviderConfigs((current) => ({
          ...current,
          [providerId]: {
            ...current[providerId],
            baseUrl: data.correctedBaseUrl,
          },
        }));
      }
      setTestResult({
        ok: modelAvailable,
        message: modelAvailable
          ? `连接成功 · ${models.length ? `${models.length} 个模型可用` : describeProtocol(data.protocolUsed)} · ${data.latency} ms`
          : `连接成功，但模型 ${provider.model} 不在密钥可见列表中，请重新选择。`,
        models,
        endpoint: data.endpoint,
      });
    } catch (error) {
      setTestResult({ ok: false, message: error.message });
    } finally {
      setTesting(false);
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setToast({ type: "success", message: "提示词已复制，可以粘贴到编程工具了。" });
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
      setToast({ type: "success", message: "提示词已复制。" });
    }
  }

  function downloadText(text, tab) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `yangou-${tab}-${new Date().toISOString().slice(0, 10)}.md`;
    link.click();
    URL.revokeObjectURL(url);
    setToast({ type: "success", message: "Markdown 文件已导出。" });
  }

  function resetToIdea() {
    setResult(null);
    setAnswers({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restoreHistory(item) {
    setIdea(item.idea);
    setTaskType(item.taskType || "auto");
    setTargetTool(item.targetTool || "codex");
    setCreationMode(item.creationMode || item.result?.requirement?.contentDomain || "code");
    setContentScene(item.contentScene || item.result?.requirement?.scene || "auto");
    setArtifactType(item.artifactType || item.result?.requirement?.artifact || "auto");
    setContentTarget(item.contentTarget || item.result?.requirement?.targetTool || "general");
    setAnswers(item.answers || {});
    setResult(item.result);
    setHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteHistory(id) {
    const nextHistory = history.filter((item) => item.id !== id);
    setHistory(nextHistory);
    if (dataReady) {
      saveHistory(nextHistory, historySettings.limit).catch(() => {
        setToast({ type: "error", message: "历史记录保存失败。" });
      });
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button
          type="button"
          className="brand-button"
          onClick={() => {
            setResult(null);
          }}
          aria-label="返回言构首页"
        >
          <BrandMark />
          <span className="brand-name">言构</span>
          <span className="brand-divider" />
          <span className="brand-sub">VIBE PROMPT COMPILER</span>
        </button>

        <div className="header-actions">
          {desktopBridgeAvailable && (
            <button
              type="button"
              className={`header-icon-button always-on-top-button ${alwaysOnTop ? "is-active" : ""}`}
              onClick={toggleAlwaysOnTop}
              disabled={alwaysOnTopBusy}
              aria-pressed={alwaysOnTop}
              aria-label={alwaysOnTop ? "取消窗口置顶" : "窗口始终置顶"}
              title={alwaysOnTop ? "取消窗口置顶" : "窗口始终置顶"}
            >
              {alwaysOnTop ? <PinOff size={17} /> : <Pin size={17} />}
              <span>{alwaysOnTop ? "已置顶" : "置顶"}</span>
            </button>
          )}
          <button type="button" className="header-icon-button" onClick={() => setHistoryOpen(true)}>
            <History size={17} />
            <span>历史</span>
            {history.length > 0 && <b>{history.length}</b>}
          </button>
          <button type="button" className="header-icon-button" onClick={() => setSettingsOpen(true)}>
            <Settings2 size={17} />
            <span>设置</span>
          </button>
          <button
            type="button"
            className="new-button"
            onClick={() => {
              setResult(null);
              setIdea("");
              setAnswers({});
            }}
          >
            <Plus size={16} />
            新建
          </button>
        </div>
      </header>

      {result ? (
        <ResultView
          result={result}
          idea={idea}
          answers={answers}
          setAnswers={setAnswers}
          onRecompile={() => handleCompile(answers)}
          onBack={resetToIdea}
          onCopy={copyText}
          onDownload={downloadText}
          isCompiling={isCompiling}
          provider={provider}
        />
      ) : (
        <IntroView
          idea={idea}
          setIdea={setIdea}
          creationMode={creationMode}
          taskType={taskType}
          targetTool={targetTool}
          contentScene={contentScene}
          artifactType={artifactType}
          contentTarget={contentTarget}
          onOpenFunctionDrawer={() => setFunctionDrawerOpen(true)}
          preview={preview}
          provider={provider}
          onCompile={() => handleCompile(answers)}
          isCompiling={isCompiling}
        />
      )}

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        providerId={providerId}
        setProviderId={chooseProvider}
        providerState={provider}
        setProviderConfig={setProviderConfig}
        provider={provider}
        onTest={testConnection}
        testing={testing}
        testResult={testResult}
        setTestResult={setTestResult}
        appInfo={appInfo}
        updateState={updateState}
        autoCheckUpdates={autoCheckUpdates}
        setAutoCheckUpdates={setAutoCheckUpdates}
        onCheckUpdates={checkForUpdates}
        onShowUpdate={() => setUpdateDialogOpen(true)}
        appearance={appearance}
        setAppearance={setAppearance}
        wallpaperUrl={wallpaperUrl}
        wallpaperBusy={wallpaperBusy}
        onSelectWallpaper={chooseWallpaper}
        onClearWallpaper={removeWallpaper}
        historySettings={historySettings}
        setHistorySettings={updateHistorySettings}
        historyCount={history.length}
        onClearHistory={clearHistoryRecords}
        onExportData={exportUserData}
        onImportData={importUserData}
      />
      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        historyEnabled={historySettings.enabled}
        onRestore={restoreHistory}
        onDelete={deleteHistory}
        onClear={clearHistoryRecords}
      />
      <FunctionDrawer
        open={functionDrawerOpen}
        onClose={() => setFunctionDrawerOpen(false)}
        creationMode={creationMode}
        setCreationMode={chooseCreationMode}
        taskType={taskType}
        setTaskType={setTaskType}
        targetTool={targetTool}
        setTargetTool={setTargetTool}
        contentScene={contentScene}
        setContentScene={setContentScene}
        artifactType={artifactType}
        setArtifactType={setArtifactType}
        contentTarget={contentTarget}
        setContentTarget={setContentTarget}
      />
      <UpdateDialog
        open={updateDialogOpen}
        updateState={updateState}
        onClose={() => setUpdateDialogOpen(false)}
        onRetry={() => checkForUpdates(true)}
        onUpdate={openUpdateRelease}
      />
      <Toast toast={toast} />
    </div>
  );
}
