# AI 生图聚合工具 — 学习教程

## 权限规则

- **本项目目录 (`P:/image-builder/`) 及子目录**：完全读写权限，无需确认
- **其他路径的写操作**：必须先征得用户同意

---

## 概述

本项目是一个 AI 图片生成聚合工具（代号 **PixelForge**），通过它你将学会一套现代前端全栈开发的主流技术组合。教程按实现步骤组织，每个步骤先讲概念，再做对应的代码实现。

**目标读者：** 有基础前端知识（HTML/CSS/JS），想学习 Next.js 全栈开发的开发者。

**项目最终效果：** 一个可以调用 OpenAI gpt-image-2 模型进行文生图和图生图的 Web 应用，支持自定义 API 代理地址。

**项目文件导航：**
| 文件 | 用途 |
|------|------|
| `CLAUDE.md` | 本文档 — 学习教程 + AI 协作指南 |
| `DESIGN.md` | 架构设计文档 — API 设计、组件树、数据模型 |
| `STYLE_GUIDE.md.md` | 视觉设计规范 — 颜色/字体/圆角/间距令牌 |
| `UI_EXAMPLE.html` | 交互原型 — 可直接在浏览器打开预览最终效果 |

---

## 你将学到的技术栈

| 技术 | 用途 | 为什么选它 |
|------|------|------------|
| **Next.js 15 (App Router)** | 全栈框架 | React 生态最主流的全栈方案，API Routes 天然解决前端调 API 的安全问题 |
| **TypeScript** | 类型系统 | 在编写时捕获错误，而非运行时才发现 |
| **Tailwind CSS 4** | 样式方案 | 样式写在 HTML class 里，无需维护独立 CSS 文件 |
| **shadcn/ui** | 组件库 | 不是传统的 npm 包，而是把源码复制到你的项目里，完全可控可改 |
| **OpenAI SDK** | AI 调用 | 服务端安全调用 OpenAI API，Key 不暴露到浏览器 |
| **localStorage** | 数据持久化 | 个人工具无需数据库，浏览器存储即可 |

---

## 设计系统：PixelForge Sketch

本项目有一套完整的设计规范（详见 `STYLE_GUIDE.md.md`），实现时需严格遵守。设计原型见 `UI_EXAMPLE.html`（可直接在浏览器打开预览）。

### 设计理念

**"高精细度线框、低饱和度留白、技术感等宽强调"** — 将生产力工具的质感与蓝图草稿的艺术感结合。

### 颜色系统

采用无彩色系（Achromatic）为主，辅以极少量的状态颜色：

| 令牌 | 颜色值 | Tailwind | 场景 |
|------|--------|----------|------|
| 画布背景 | `#FAFAFA` | `bg-zinc-50` | 页面底色、结果输出底框 |
| 面板背景 | `#FFFFFF` | `bg-white` | 侧边栏、参数面板、核心卡片 |
| 默认边框 | `#E4E4E7` | `border-zinc-200` | 静态分界线、弱化边框 |
| 悬停边框 | `#A1A1AA` | `border-zinc-400` | 鼠标悬停的交互反馈 |
| 聚焦边框 | `#000000` | `border-black` | 选中态、focus 输入框 |
| 正文文字 | `#09090B` | `text-zinc-950` | 核心标题、正文 |
| 辅助文字 | `#71717A` | `text-zinc-500` | 副标题、参数标签、placeholder |
| 强调琥珀 | `#F59E0B` | `amber-500` | AI Thinking 状态点缀 |

### 圆角规范

硬朗几何风，禁止过度圆润：

| 级别 | 值 | Tailwind | 适用 |
|------|----|----------|------|
| 大 | `12px` | `rounded-xl` | 主画布、主卡片、弹窗 |
| 中 | `8px` | `rounded-lg` | 按钮、输入框、选项卡 |
| 小 | `4px` | `rounded` | 微型标签 (Badge)、下拉菜单项 |

### 字体系统

| 用途 | 字体 | Tailwind 配置 |
|------|------|--------------|
| UI 界面 | **Plus Jakarta Sans** 或 Inter | body 字体，`leading-relaxed` (1.5) |
| 数据/指标 | **JetBrains Mono** 或 Geist Mono | `.mono` class，用于参数值、分辨率、Seed、Revised Prompt |

### 画布点阵背景

主工作区使用微型点阵增强 "Sketch" 视觉隐喻：

```css
background-color: #fafafa;
background-image: radial-gradient(#e5e7eb 1px, transparent 1px);
background-size: 16px 16px;
```

### 组件状态约定

| 组件 | 默认 | 悬停 | 激活/焦点 |
|------|------|------|----------|
| 主按钮 | 黑底白字 (`bg-black text-white`) | `bg-zinc-800` | 加载态加 `animate-pulse` |
| 参数卡片 | 白底 + 灰色边框 | 白底 + 黑色边框 | 浅灰底 + 黑色边框 |
| 输入框 | `border-zinc-200` | `border-zinc-300` | `border-black`，无发光外圈 |

---

## Step 0: 前置知识速览

### 0.1 App Router 是什么？

Next.js 有两套路由系统：旧的 `pages/` 和新的 `app/`（App Router）。本项目用 App Router。

**核心概念：**
- 文件即路由：`src/app/page.tsx` → 访问 `/`，`src/app/api/generate/route.ts` → 访问 `/api/generate`
- `layout.tsx`：包裹子页面的外壳，适合放导航栏、侧边栏等持久 UI
- `page.tsx`：具体页面的内容
- `route.ts`：API 端点，返回 JSON 而非 HTML

**关键理解：** App Router 中的组件默认是 **Server Component**（在服务端渲染，无法使用 `useState`、`useEffect` 等）。需要交互的组件加 `"use client"` 指令声明为 Client Component。

### 0.2 Server Component vs Client Component

```
┌────────────────────────────────────────────┐
│              服务端 (Node.js)                │
│  ┌──────────────────────────────────────┐   │
│  │  layout.tsx (Server Component)       │   │
│  │  page.tsx  (Server Component)        │   │
│  │  route.ts  (API Route)               │   │
│  │                                      │   │
│  │  这些代码只在服务端运行               │   │
│  │  可以直接读文件系统、调数据库、调 API  │   │
│  │  不能使用 useState / useEffect        │   │
│  └──────────────────────────────────────┘   │
└────────────────────────────────────────────┘
         │  HTML 传输到浏览器
         ▼
┌────────────────────────────────────────────┐
│              浏览器                          │
│  ┌──────────────────────────────────────┐   │
│  │  "use client" 组件                   │   │
│  │  - TabSwitcher                       │   │
│  │  - PromptInput                       │   │
│  │  - GenerateButton                    │   │
│  │  - SettingsModal                     │   │
│  │                                      │   │
│  │  这些代码在浏览器里跑                  │   │
│  │  可以用 useState / useEffect / onClick│   │
│  └──────────────────────────────────────┘   │
└────────────────────────────────────────────┘
```

### 0.3 本项目中的分工

| 代码位置 | 运行环境 | 适合做什么 |
|----------|----------|------------|
| `page.tsx` | 服务端 | 初始数据组装、SEO、整体布局 |
| `"use client"` 组件 | 浏览器 | 表单交互、状态管理、localStorage 读写 |
| `route.ts` | 服务端 | 调用 OpenAI SDK（Key 安全不泄露） |

### 0.4 API Route 的安全模型

这是理解本项目的关键：

```
❌ 错误做法（纯前端直接调 OpenAI）：
   浏览器 ──fetch()──▶ api.openai.com
   问题：API Key 暴露在前端代码/网络请求中，任何人 F12 就能偷走

✅ 正确做法（Next.js API Route 代理）：
   浏览器 ──POST──▶ /api/generate ──SDK──▶ api.openai.com
   浏览器永远不知道 API Key，Key 只在服务端内存中
```

### 0.5 Tailwind CSS 速成

Tailwind 的本质：**写在 class 里的 CSS 原子类**。

```html
<!-- 传统写法 -->
<div class="card">
  <h1 class="title">Hello</h1>
</div>

<!-- Tailwind 写法 -->
<div class="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
  <h1 class="text-2xl font-bold text-gray-900">Hello</h1>
</div>
```

**常用模式：**
| 需求 | Tailwind class |
|------|----------------|
| 最大宽度 + 居中 | `max-w-2xl mx-auto` |
| 卡片白色背景圆角阴影 | `bg-white rounded-lg shadow-md` |
| flex 水平排列居中 | `flex items-center justify-center` |
| 间距 | `p-4`(padding), `m-2`(margin), `gap-3`(flex/grid gap) |
| 响应式 | `md:flex`(≥768px 时变 flex), `lg:text-lg`(≥1024px 时变大) |

### 0.6 shadcn/ui 的工作方式

shadcn/ui **不是** `npm install shadcn-ui`。它的原理是：

```
npx shadcn-ui add button
  → 把 button.tsx 源码复制到你的 src/components/ui/button.tsx
  → 你可以直接修改源码
  → 基于 Radix UI（无障碍）+ Tailwind 样式
  → 不像 MUI/Antd 那样有一个庞大的 npm 包
```

**使用 shadcn 组件：**
```tsx
import { Button } from "@/components/ui/button";

<Button variant="default" size="lg">生成图片</Button>
```

---

## Step 1: 项目初始化

> 用浏览器打开 `UI_EXAMPLE.html`，这是我们要还原的目标效果。样式规范参考 `STYLE_GUIDE.md.md`。

### 学到的知识
- Next.js 项目结构
- Tailwind CSS 4 的配置方式
- shadcn/ui 的初始化和组件注册
- 根据设计规范定制 shadcn/ui 的 CSS 变量

### 关键概念

**项目根目录文件认知：**
```
image-builder/
├── package.json          # 依赖声明 + 脚本
├── next.config.ts        # Next.js 配置（图片域名、重定向等）
├── tsconfig.json         # TypeScript 配置
├── postcss.config.mjs    # Tailwind 编译配置
├── components.json       # shadcn/ui 配置（组件输出路径、样式策略）
└── src/app/
    ├── layout.tsx        # 根布局，全局 UI 外壳
    ├── page.tsx          # 首页（/ 路由）
    └── globals.css       # Tailwind 指令 + CSS 变量
```

**Tailwind CSS 4 的特别之处：**
- Tailwind 4 使用 `@import "tailwindcss"` 而不是 `@tailwind base/components/utilities`
- 配置通过 CSS 变量（`@theme`）而非 `tailwind.config.ts`
- shadcn/ui 目前基于 Tailwind 3 的 CSS 变量体系，所以用传统配置方式

**为什么 package.json 的 scripts 重要：**
```json
{
  "scripts": {
    "dev": "next dev",        // 开发模式，热更新，访问 localhost:3000
    "build": "next build",    // 生产构建
    "start": "next start"     // 启动生产服务器
  }
}
```

---

## Step 2: 类型定义与工具函数

### 学到的知识
- TypeScript 类型系统基础
- 如何用类型保证 API 请求/响应的正确性

### 关键概念

**类型是你的第一层文档：**
```typescript
// 不需要注释，类型本身就说明了所有可能性
type ImageQuality = "low" | "medium" | "high";

// 联合类型 = 限制只能从这些值里选，写错会报编译错误
let q: ImageQuality = "ultra"; // ❌ TypeScript 会报错
```

**interface vs type：**
- `type`：适合联合类型、简单别名
- `interface`：适合对象结构，可以 extends
- 本项目混合使用，没有严格界限

**localStorage 封装的意义：**
```typescript
// 把 JSON 序列化/反序列化封装起来，
// 调用方不需要知道底层是 localStorage
export function getSettings(): UserSettings {
  const raw = localStorage.getItem("image-builder-settings");
  return raw ? JSON.parse(raw) : { apiKey: "", baseUrl: "https://api.openai.com/v1" };
}
```

### 动手要点
- 先看 `src/lib/types.ts`，理解所有类型定义
- 再看 `src/lib/settings.ts` 和 `history.ts`，理解 localStorage 的封装模式

---

## Step 3: API Routes 实现

### 学到的知识
- Next.js Route Handler 的写法
- OpenAI SDK 的使用方式
- HTTP 请求/响应处理
- FormData 解析（图生图 multipart 上传）

### 关键概念

**Route Handler 的基本结构：**
```typescript
// src/app/api/generate/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  // 1. 解析请求
  const body = await request.json();

  // 2. 从 Header 获取用户配置
  const apiKey = request.headers.get("Authorization")?.replace("Bearer ", "");
  const baseUrl = request.headers.get("X-Base-URL") || "https://api.openai.com/v1";

  // 3. 调用 OpenAI
  const client = new OpenAI({ apiKey, baseURL: baseUrl });
  const result = await client.images.generate({ ... });

  // 4. 返回结果
  return NextResponse.json({ success: true, images: result.data });
}
```

**理解 async/await：**
```typescript
// async 函数自动返回 Promise
async function generate(): Promise<GenerationResult> { ... }

// await 等待异步操作完成，不阻塞主线程
const result = await client.images.generate({ ... });
// 代码会在这里"暂停"，等 API 返回后继续
```

**FormData 处理的区别：**
- JSON 请求：`await request.json()` → 直接拿到对象
- FormData 请求（图生图）：`await request.formData()` → 从中提取文件和字段

### 动手要点
- 先理解 `/api/generate`（JSON 传参，较简单）
- 再理解 `/api/edit`（multipart/form-data，多一步 FormData 解析）

---

## Step 4: shadcn/ui 基础组件

### 学到的知识
- Radix UI 的无障碍设计理念
- shadcn/ui 组件的组合使用方式
- Tailwind 变体 (variants) 的设计模式

### 关键概念

**为什么用 Radix UI 做底层：**
传统组件库自己实现所有交互逻辑（点击、键盘、焦点等）。Radix UI 只提供**行为逻辑**（accessibility），不提供样式。shadcn/ui 给 Radix 加上 Tailwind 样式 → 既有无障碍保障，又能完全控制外观。

**组件的 variants 模式：**
```typescript
// shadcn/ui 用 class-variance-authority (cva) 管理样式变体
const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md",  // 基础样式
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        outline: "border border-input bg-background",
      },
      size: {
        default: "h-10 px-4",
        lg: "h-11 px-8",
      },
    },
  }
);
// 使用：<Button variant="outline" size="lg">
```

### 动手要点
- 打开 `src/components/ui/button.tsx`，看 cva 的用法
- 对比 Dialog 和 Select 的源码，理解 Radix 的 `Root/Trigger/Content` 组合模式

---

## Step 5: 业务组件实现

### 学到的知识
- React 状态管理（useState）
- 父子组件通信（props 下传，回调上抛）
- 受控组件模式
- 文件上传处理

### 关键概念

**页面三栏布局（对照 UI_EXAMPLE.html）：**
```
┌──────────────────┬──────────────────────────┬──────────────────┐
│  HistorySidebar  │      MainContent         │ ParameterPanel   │
│  (w-72, 左侧)    │      (flex-1, 中间)      │  (w-80, 右侧)    │
│                  │                          │                  │
│  LogoBar         │  Header + TabSwitcher    │  SizeSelector    │
│  HistoryList     │  PromptInput             │  ThinkingSelect  │
│  StatusBar       │  ImageUpload (图生图)    │  QualitySelect   │
│                  │  GenerateButton          │  FormatSelect    │
│                  │  ResultDisplay           │  SeedInput       │
│                  │    └ ImageViewer         │  ModerationSelect│
│                  │    └ InfoBar             │                  │
└──────────────────┴──────────────────────────┴──────────────────┘
```

**状态提升 (Lifting State Up)：**
```
多个子组件需要共享同一份数据时，把状态提到它们的共同父组件：

page.tsx (持有 generationParams 状态)
  ├── QualitySelect    ← props: params, onChange
  ├── ThinkingSelect   ← props: params, onChange
  └── SizeSelect       ← props: params, onChange

所有参数控件展示同一个 params 对象，修改通过 onChange 回调通知父组件更新
```

**受控组件模式：**
```tsx
// 受控组件：值由 React state 驱动，不是 DOM 自己维护
function PromptInput({ value, onChange }: Props) {
  return (
    <textarea
      value={value}                        // 值来自 props
      onChange={(e) => onChange(e.target.value)}  // 变化通知父组件
    />
  );
}
```

**"use client" 的使用时机：**
任何使用了以下特性的组件都需要 `"use client"`：
- `useState` / `useEffect` / `useRef`
- `onClick` / `onChange` 等事件处理
- 浏览器 API（localStorage、FileReader 等）
- React Context

**页面布局参考：** 打开 `UI_EXAMPLE.html` 可以看到完整的三栏布局原型 — 左侧历史边栏 + 中间主工作区 + 右侧参数面板。

### 动手要点
- 先看 `PromptInput`（最简单的受控组件）
- 再看 `ImageUpload`（涉及 File API、预览 URL、拖拽）
- 最后看 `ResultDisplay`（下载 blob、全屏预览）

---

## Step 6: 页面组装

### 学到的知识
- 服务端组件与客户端组件的组合
- 状态在页面层的组织方式
- 自定义 Hook 的用途

### 关键概念

**三栏布局结构（对应 UI_EXAMPLE.html）：**
```tsx
// page.tsx — 可以是 Server Component（无 "use client"）
// 因为所有交互逻辑都封装在子组件里
export default function HomePage() {
  return (
    <main className="flex h-screen">
      {/* 左侧：历史记录侧边栏 (w-72) */}
      <HistorySidebar />
      {/* 中间：主工作区 + 结果展示 */}
      <MainContent />
      {/* 右侧：参数控制面板 (w-80) */}
      <ParameterPanel />
    </main>
  );
}
```

**自定义 Hook 提取逻辑：**
```typescript
// hooks/use-settings.ts
// 把 localStorage 读写、状态管理封装成 hook
// page.tsx 只需调用 const { settings, updateSettings } = useSettings();
// 不需要关心 localStorage 的细节
```

**Hook 的本质：**
Hook 就是以 `use` 开头的函数，内部可以使用其他 Hook（useState 等）。它的价值在于**从组件中提取可复用的状态逻辑**。

### 动手要点
- 理解 `useHistory` 和 `useSettings` 这两个 hook 的设计
- 观察 page.tsx 如何借助 hook 保持简洁

---

## Step 7: 设置管理

### 学到的知识
- Dialog/Modal 的交互模式
- 表单验证
- localStorage 持久化

### 关键概念

**设置的数据流：**
```
用户填写表单 → 点击保存
  → 更新 React state (即时生效)
  → 写入 localStorage (持久化，刷新后还在)
```

**为什么 API Key 从请求 Header 传递而非写在 .env.local：**
```
.env.local 方式：
  前后端共享 .env.local → Key 写死在部署时 → 换 Key 要重新部署

Header 传递方式（本项目）：
  用户自己填写 Key → 存在 localStorage → 每次请求动态传给 API Route
  → 随时可改，不需要重启/重新部署
  → 天然支持多人各自用自己的 Key
```

### 动手要点
- 看 SettingsModal 如何用 Dialog 组件搭建弹窗
- 理解 `useSettings` hook 如何把 localStorage 操作封装成 React 友好的 API

---

## Step 8: 历史记录

### 学到的知识
- 数组的 CRUD 操作
- localStorage 容量管理
- Canvas API（图片压缩）

### 关键概念

**图片压缩为什么需要 Canvas：**
```typescript
// localStorage 单个 key 最大约 5MB，原图 base64 可能超过
// 用 Canvas 缩小后再存
function compressImage(base64: string, maxWidth: number): Promise<string> {
  const img = new Image();
  img.src = base64;
  // ... 等图片加载完成后
  const canvas = document.createElement("canvas");
  canvas.width = maxWidth;
  canvas.height = img.height * (maxWidth / img.width);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.8);
}
```

**淘汰策略（FIFO）：**
```typescript
function addHistory(entry: HistoryEntry): HistoryEntry[] {
  const history = getHistory();
  const newHistory = [entry, ...history].slice(0, 50);
  // 超出 50 条的部分被 slice 裁掉，最旧的自动淘汰
  localStorage.setItem("image-builder-history", JSON.stringify(newHistory));
  return newHistory;
}
```

### 动手要点
- 理解图片压缩的异步流程（Image 加载 → Canvas 绘制 → toDataURL）
- 理解 `.slice(0, 50)` 如何自动淘汰超出的记录

---

## 技术深度路线图

如果你想深入某个方向，这里是建议的进阶路径：

### 方向 1: 前端工程化
1. ESLint + Prettier 配置
2. Git hooks（husky + lint-staged）
3. CI/CD（GitHub Actions → Vercel 自动部署）
4. 环境变量管理（dev/staging/prod）

### 方向 2: React 深入
1. useReducer（替代复杂场景的多个 useState）
2. React Context（深层组件通信，避免 props 逐层传递）
3. useMemo / useCallback（性能优化）
4. React Server Component 的数据获取模式

### 方向 3: 全栈能力
1. Next.js Middleware（请求拦截、路由保护）
2. Server Actions（替代 API Routes 的另一种数据变更方式）
3. 数据库接入（Prisma + SQLite/PostgreSQL）
4. 用户认证（NextAuth.js / Clerk）

### 方向 4: 多厂商扩展
1. 抽象 Provider 接口
2. 适配不同 API 的差异（请求格式、认证方式、返回结构）
3. 并行调用多厂商（Promise.all）

---

## 常见问题

### Q: 为什么不直接用 Vite + React？
A: Vite 是纯前端工具。本项目核心需求是**前端不能直接调 OpenAI API**（Key 安全问题），必须有一个服务端代理。用 Next.js 一个框架同时解决前端 + API 代理，比 Vite + 另写 Express 后端更简洁。

### Q: 为什么不用 Prisma + 数据库存历史？
A: 个人工具、单用户使用，localStorage 完全够用。引入数据库会增加部署复杂度（需要数据库实例），背离了「简洁可维护」的目标。但如果未来要支持多人使用，数据库就是必须的。

### Q: `"use client"` 会导致什么性能问题？
A: Client Component 的 JS 会被打包发送到浏览器，增加首屏加载体积。这就是为什么我们尽量把不需要交互的部分（如 layout.tsx 的外壳）保持为 Server Component。本项目的策略是：叶子节点加 `"use client"`，父节点保持 Server Component。

### Q: 怎么判断一个组件该不该加 `"use client"`？
A: 问自己一个问题：这个组件需要响应用户操作吗？需要 → `"use client"`；不需要（只是展示数据）→ Server Component。
