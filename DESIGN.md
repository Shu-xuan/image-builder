# AI 生图聚合工具 — 设计文档

## 1. 项目背景

构建一个个人使用的 AI 图片生成聚合工具，统一接入各厂商生图 API。首期实现 OpenAI `gpt-image-2`，后续扩展 Google Imagen 等厂商。

**核心目标：** 一个界面搞定文生图和图生图，不用在各个平台间来回切换。

---

## 2. 功能范围

### 2.1 首期（OpenAI gpt-image-2）

| 功能 | 说明 |
|------|------|
| 文生图 | 提示词 → 调用 `POST /v1/images/generations` 生成图片 |
| 图生图 | 上传参考图 + 提示词 → 调用 `POST /v1/images/edits` 编辑生成 |
| 自定义请求 URL | 支持填写任意 Base URL（适配中转/代理服务） |
| 生成历史 | 本地存储最近 50 条记录，可回看、下载 |
| 参数配置 | thinking / quality / size / output_format / seed / moderation |
| API Key 管理 | 支持配置 API Key + 自定义 Base URL，localStorage 持久化 |

### 2.2 后续扩展

- Google Imagen (Nano Banana)
- 批量生成
- 提示词模板库
- 生成结果对比（同 prompt 不同模型）

---

## 3. 目标模型：gpt-image-2

### 3.1 模型简介

`gpt-image-2` 是 OpenAI 于 2026 年 4 月发布的最新旗舰生图模型，替代 DALL-E 3（DALL-E 已于 2026 年 5 月 12 日下线）。

### 3.2 核心优势

- **文字渲染近乎完美** — 支持中文/英文/日文等多语言精准渲染
- **内置推理 (Thinking)** — 生成前可进行布局规划、风格参照和自我检查
- **密集场景** — 可处理 100+ 元素而不遗漏或幻觉
- **多轮编辑一致性** — 修改局部时保留人物面部、构图等

### 3.3 API 端点

gpt-image-2 使用两个端点：

| 端点 | 用途 | 请求格式 |
|------|------|----------|
| `POST /v1/images/generations` | 文生图 | JSON body |
| `POST /v1/images/edits` | 图生图 / 图片编辑 | multipart/form-data（图片 + prompt） |

**关键点：** gpt-image-2 不走 `/v1/chat/completions`（那是旧版 GPT-4o 生图路径），而是使用标准的 Images API。

### 3.4 核心参数

| 参数 | 类型 | 可选值 | 说明 |
|------|------|--------|------|
| `model` | string | `gpt-image-2` | 固定值 |
| `prompt` | string | 最长 32000 字符 | 文生图为图片描述，图生图为编辑指令 |
| `size` | string | `1024x1024`, `1024x1536`, `1536x1024`, `2000x1000`, `1000x2000`, `2000x667`, `667x2000` | 输出尺寸 |
| `quality` | string | `low`, `medium`, `high` | 质量等级 |
| `thinking` | string | `off`, `low`, `medium`, `high` | 推理预算，越高越精细但越贵越慢 |
| `output_format` | string | `png`, `jpeg`, `webp` | 输出格式 |
| `n` | integer | 1–10 | 生成数量（仅 generations） |
| `moderation` | string | `auto`, `low` | 内容安全过滤 |
| `seed` | integer | 任意 int32 | 复现控制（弱保证） |
| `background` | string | `auto`, `opaque` | **不支持 transparent** |

### 3.5 价格参考

| 计费类型 | 每百万 token 价格 |
|----------|-------------------|
| 文本输入 | $5 |
| 图片输入 | $8 |
| 文本输出 | $10 |
| 图片输出 | $30 |

实际单张生成约 $0.04–$0.35，取决于尺寸和质量。

### 3.6 生成速度

- 1024×1024 高质量 + thinking=medium：约 10–60 秒
- 建议前端超时设为 120 秒

---

## 4. 技术选型

| 层级 | 技术 | 选型理由 |
|------|------|----------|
| 框架 | **Next.js 15** (App Router) | React 全栈框架，API Routes 代理请求，保护 API Key |
| 语言 | **TypeScript** | 类型安全 |
| 样式 | **Tailwind CSS 4** | 原子化 CSS，开发快 |
| 组件库 | **shadcn/ui** | Radix UI + Tailwind，可定制 |
| AI SDK | **openai** (npm) | OpenAI 官方 Node.js SDK，仅服务端调用 |
| 图标 | **lucide-react** | 轻量，与 shadcn/ui 配套 |
| 存储 | **localStorage** | 个人工具无需数据库 |
| 部署 | **Vercel** 或 `npm run dev` | 本地/云端均可 |

### 为什么需要 Next.js（不能纯前端）？

OpenAI API 不支持浏览器直接调用（CORS 限制），且 API Key 绝不能暴露在前端。Next.js API Routes 作为中间代理，Key 只存在于服务端：

```
浏览器 ──▶ Next.js API Route ──openai SDK──▶ api.openai.com (或用户自定义的中转 URL)
                (服务端, Key 安全)
```

---

## 5. 架构设计

### 5.1 整体架构图

```
┌──────────────────────────────────────────────────────┐
│                       Browser                         │
│  ┌──────────┐ ┌───────────────────────────────────┐  │
│  │ History  │ │          Main Content              │  │
│  │ Sidebar  │ │  ┌──────────────────────────────┐ │  │
│  │          │ │  │  Tab: 文生图 | 图生图        │ │  │
│  │ 历史1    │ │  │  PromptInput (textarea)      │ │  │
│  │ 历史2    │ │  │  ImageUpload (图生图模式)     │ │  │
│  │ ...      │ │  │  ──────────────────────────  │ │  │
│  │          │ │  │  thinking / quality / size    │ │  │
│  │          │ │  │  output_format / seed         │ │  │
│  │          │ │  │  ──────────────────────────  │ │  │
│  │          │ │  │  [Generate] 按钮              │ │  │
│  │          │ │  │  ResultDisplay (结果展示)     │ │  │
│  │          │ │  └──────────────────────────────┘ │  │
│  └──────────┘ └───────────────────────────────────┘  │
│                    ┌──────────┐                       │
│                    │ Settings │ (弹窗)                │
│                    └──────────┘                       │
└──────────────────────────────────────────────────────┘
         │  POST /api/generate  (文生图)
         │  POST /api/edit      (图生图)
         ▼
┌──────────────────────────────────────────────────────┐
│                  Next.js Server                       │
│  ┌────────────────────────────────────────────────┐  │
│  │  API Routes                                     │  │
│  │  /api/generate  ──▶ images.generate()           │  │
│  │  /api/edit      ──▶ images.edit()               │  │
│  │                                                  │  │
│  │  使用用户配置的 Base URL 初始化 OpenAI client     │  │
│  └────────────────────────────────────────────────┘  │
│  API Key + Base URL (用户配置, localStorage) ───────▶ │
│      用户自定义的 API 地址 (官方或中转)               │
└──────────────────────────────────────────────────────┘
```

### 5.2 数据流

```
用户输入 prompt → 配置参数(thinking/quality/...) → 点击生成
  → POST /api/generate { prompt, size, quality, thinking, ... }
    → 服务端从 Authorization header 读取用户 API Key
    → 实例化 openai client (baseURL = 用户配置的地址)
    → client.images.generate()
    → 返回 image base64
  → 前端展示图片
  → 压缩后存入 localStorage 历史
```

---

## 6. API 设计

### 6.1 `POST /api/generate` — 文生图

调用 `openai.images.generate()` → `POST {baseURL}/images/generations`

```
Request:
{
  "prompt": "一只坐在沙发上的橘猫，日系动画风格，柔光",
  "size": "1024x1024",
  "quality": "high",
  "thinking": "medium",
  "output_format": "png",
  "n": 1,
  "seed": 42,
  "moderation": "auto"
}

Response 200:
{
  "success": true,
  "images": [
    { "b64_json": "iVBORw0KGgo...", "revised_prompt": "..." }
  ],
  "model": "gpt-image-2"
}

Response 400/500:
{
  "success": false,
  "error": "错误描述"
}
```

### 6.2 `POST /api/edit` — 图生图 / 图片编辑

调用 `openai.images.edit()` → `POST {baseURL}/images/edits`
使用 FormData（multipart/form-data），因为需要上传图片文件。

```
Request: multipart/form-data
  - image: File（用户上传的参考图）
  - prompt: "把背景从室内换成海滩日落"
  - quality: "high"
  - thinking: "medium"
  - size: "auto"
  - output_format: "png"

Response 200:
{
  "success": true,
  "images": [
    { "b64_json": "iVBORw0KGgo..." }
  ],
  "model": "gpt-image-2"
}
```

### 6.3 API Key 与 Base URL 传递方式

API Key 和 Base URL 不存服务端环境变量，而是由用户在前端 Settings 弹窗中填写，存在 localStorage。每次请求时通过 Header 传递：

```
POST /api/generate
Authorization: Bearer sk-user-provided-key
X-Base-URL: https://api.openai.com/v1    (或 https://your-proxy.com/v1)
Content-Type: application/json
{ ... }
```

这样用户随时可以切换 Key 和代理地址，无需重启服务。

### 6.4 OpenAI Client 初始化（服务端）

```typescript
// 每个请求动态创建 client，使用用户配置的 Key 和 Base URL
const client = new OpenAI({
  apiKey: userApiKey,       // 从 Authorization header 取
  baseURL: userBaseUrl,     // 从 X-Base-URL header 取
  timeout: 120_000,         // 120 秒超时
});
```

---

## 7. 组件设计

### 7.1 组件树

```
RootLayout
└── HomePage
    ├── SettingsModal          # API Key + Base URL 设置
    ├── HistorySidebar         # 左侧边栏
    └── MainContent
        ├── TabSwitcher        # 「文生图」「图生图」
        ├── PromptInput        # textarea
        ├── ImageUpload        # 拖拽/点击上传（仅图生图模式）
        ├── ParamControls
        │   ├── QualitySelect  # low | medium | high
        │   ├── ThinkingSelect # off | low | medium | high
        │   ├── SizeSelect     # 多种分辨率
        │   ├── FormatSelect   # png | jpeg | webp
        │   └── SeedInput      # 可选，数字输入
        ├── GenerateButton     # 主按钮 + 加载状态
        └── ResultDisplay
            ├── ImageViewer    # 大图预览、全屏、下载
            └── InfoBar        # 显示模型、参数、revised_prompt
```

### 7.2 组件职责

| 组件 | 职责 | 关键状态 |
|------|------|----------|
| `SettingsModal` | API Key + Base URL 填写/编辑 | isOpen, apiKey, baseUrl |
| `HistorySidebar` | 历史记录列表、点击回填 | entries[], selectedId |
| `TabSwitcher` | 文生图 / 图生图模式切换 | activeTab |
| `PromptInput` | 提示词输入，Ctrl+Enter 生成 | value |
| `ImageUpload` | 拖拽/点击上传，缩略图预览 | file, previewUrl |
| `ParamControls` | thinking/quality/size/format/seed | 各参数值 |
| `GenerateButton` | 触发生成，loading/success/error 三态 | status |
| `ResultDisplay` | 展示结果、下载、复制 | imageData, metadata |

---

## 8. 数据模型

### 8.1 TypeScript 类型

```typescript
// 生成模式
type GenerationMode = "text-to-image" | "image-to-image";

// ===== gpt-image-2 参数 =====

type ImageSize =
  | "1024x1024" | "1024x1536" | "1536x1024"
  | "2000x1000" | "1000x2000" | "2000x667" | "667x2000";

type ImageQuality = "low" | "medium" | "high";

type ThinkingLevel = "off" | "low" | "medium" | "high";

type OutputFormat = "png" | "jpeg" | "webp";

type ModerationLevel = "auto" | "low";

// 生成参数
interface GenerationParams {
  model: "gpt-image-2";
  size: ImageSize;
  quality: ImageQuality;
  thinking: ThinkingLevel;
  output_format: OutputFormat;
  moderation: ModerationLevel;
  seed?: number;
  n: number;  // 仅文生图，1-10
}

// 生成结果
interface GenerationResult {
  id: string;
  prompt: string;
  images: { b64_json: string; revised_prompt?: string }[];
  model: string;
  mode: GenerationMode;
  params: GenerationParams;
  sourceImageBase64?: string;   // 图生图的原始图片
  createdAt: number;
}

// 用户设置
interface UserSettings {
  apiKey: string;
  baseUrl: string;              // 默认 https://api.openai.com/v1
}
```

### 8.2 localStorage 存储

| Key | 内容 | 说明 |
|-----|------|------|
| `image-builder-settings` | `UserSettings` JSON | API Key + 自定义 URL |
| `image-builder-history` | `GenerationResult[]` JSON | 最近 50 条 |

图片处理：
- 原图直接展示
- 存历史时压缩至宽度 512px（Canvas resize），减少 localStorage 占用
- 下载时用原图 / 重新请求

---

## 9. 目录结构

```
image-builder/
├── .env.local                     # 空或不用（Key 由用户前端填写）
├── .gitignore
├── DESIGN.md
├── package.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── components.json                # shadcn/ui
├── public/
│   └── favicon.svg
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   └── api/
    │       ├── generate/
    │       │   └── route.ts       # POST → images.generations
    │       └── edit/
    │           └── route.ts       # POST → images.edits (multipart)
    ├── components/
    │   ├── settings-modal.tsx      # API Key + Base URL
    │   ├── history-sidebar.tsx
    │   ├── tab-switcher.tsx
    │   ├── prompt-input.tsx
    │   ├── image-upload.tsx
    │   ├── parameter-controls.tsx  # thinking/quality/size/format/seed
    │   ├── generate-button.tsx
    │   ├── result-display.tsx
    │   └── ui/                     # shadcn/ui 基础组件
    │       ├── button.tsx
    │       ├── dialog.tsx
    │       ├── select.tsx
    │       ├── tabs.tsx
    │       ├── textarea.tsx
    │       ├── input.tsx
    │       └── tooltip.tsx
    ├── lib/
    │   ├── types.ts
    │   ├── history.ts
    │   ├── settings.ts
    │   └── utils.ts
    └── hooks/
        ├── use-history.ts
        └── use-settings.ts
```

---

## 10. 实现步骤

| 步骤 | 内容 |
|------|------|
| Step 1 | `create-next-app` 创建项目，安装 Tailwind + shadcn/ui + openai SDK |
| Step 2 | 编写 `src/lib/`：types.ts, utils.ts, history.ts, settings.ts |
| Step 3 | 实现 2 个 API Routes：`/api/generate`, `/api/edit` |
| Step 4 | 注册 shadcn/ui 基础组件 |
| Step 5 | 实现业务组件（9 个） |
| Step 6 | 组装 page.tsx + layout.tsx |
| Step 7 | SettingsModal：API Key + 自定义 Base URL 配置 |
| Step 8 | HistorySidebar：历史存储、回看、删除 |

---

## 11. 边界情况 & 错误处理

| 场景 | 处理 |
|------|------|
| 未填写 API Key | 打开设置弹窗，生成按钮置灰 |
| API Key 无效 (401) | Toast 提示「API Key 无效，请检查」 |
| 自定义 URL 不可达 | 提示「无法连接到 API 地址，请检查 Base URL」 |
| 网络超时 | 120 秒超时，「请求超时，请重试」 |
| 图片过大（图生图） | 前端限制 20MB，超出提示 |
| 内容审核拦截 | 「内容被安全策略拦截，请修改提示词」 |
| localStorage 满 | 自动淘汰最旧记录 |
| 空 prompt | 按钮置灰，placeholder 提示 |
| 生成中切换 Tab | 允许切换，请求不取消 |
| gpt-image-2 返回空 | 「模型未返回图片，请重试」 |
| n > 1 多张生成 | 支持多张并排展示，可分别下载 |

---

## 12. 未来扩展

- **多厂商支持**：抽象 `ImageProvider` 接口，统一文生图 + 图生图方法签名
- **Google Imagen**：对接 Google Gemini API 生图能力
- **批量生成**：一次提交多个 prompt，队列执行
- **对比模式**：同一 prompt → 多个模型 → 并排对比
- **导出功能**：历史记录导出为 ZIP / JSON
