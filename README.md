# PixelForge — AI 图片生成聚合工具

基于 Next.js 15 构建的 AI 图片生成工作台，首期接入 OpenAI **gpt-image-2** 旗舰生图模型，支持文生图 / 图生图、自定义 API 代理中转、历史管理与导入导出。

---

## 技术栈

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-black?logo=shadcnui)
![OpenAI](https://img.shields.io/badge/OpenAI-gpt--image--2-412991?logo=openai)

| 层级 | 技术 |
|------|------|
| 框架 | Next.js 15 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS 4 + shadcn/ui |
| AI SDK | openai (npm) |
| 存储 | localStorage |
| 图标 | lucide-react |

---

## 功能

- **文生图** — 调用 `POST /v1/images/generations`，支持 gpt-image-2 全参数
- **图生图** — 上传本地图片或从历史记录中选择参考图
- **三栏布局** — 左侧历史边栏 + 中间工作区 + 右侧参数面板
- **自定义中转** — 支持填写任意 Base URL 适配代理/中转服务
- **参数面板** — 尺寸 / 推理深度 / 画质 / 背景类型 / 输出格式 / 压缩率 / 种子 / 审核强度，全部可选
- **生成反馈** — Loading 动画 + 成功展示 + 错误提示
- **大图预览** — Lightbox 支持滚轮缩放、拖拽平移、键盘快捷键
- **历史管理** — localStorage 存储最近 50 条，单条删除二次确认、管理模式批量删除
- **导入导出** — JSON 格式完整导出/导入；ZIP + Markdown 索引文件导出

---

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

打开 http://localhost:3000。

1. 点击左侧齿轮图标 → **管理 API**
2. 填写 API Key 和 Base URL（使用中转服务时填写代理地址）
3. 输入 prompt → 调整右侧参数 → 点击 **Generate Masterpiece**

---

## 页面布局

```
┌─────────────────┬──────────────────────┬──────────────────┐
│  HistorySidebar │     Image Studio     │ ParameterPanel   │
│  ┌─────────────┐│  ┌────────────────┐  │ ┌──────────────┐ │
│  │ Σ PixelForge││  │ Tab: T2I | I2I │  │ │ Aspect Ratio │ │
│  │ ⚙ 管理/导出 ││  │ Prompt Input   │  │ │ [9:16][1:1]  │ │
│  ├─────────────┤│  │ Image Upload   │  │ │ [16:9][3:4]  │ │
│  │ 历史列表    ││  │ [Generate]     │  │ ├──────────────┤ │
│  │ □ T2I ...   ││  │ Output Console │  │ │ Thinking     │ │
│  │ □ T2I ...   ││  │  [image/canvas]│  │ │ Quality      │ │
│  │ □ I2I ...   ││  │  MODEL/SEED    │  │ │ Background   │ │
│  ├─────────────┤│  └────────────────┘  │ │ Format       │ │
│  │ gpt-image-2 ││                      │ │ Compression  │ │
│  └─────────────┘│                      │ │ Seed         │ │
│                  │                      │ │ Moderation   │ │
│                  │                      │ └──────────────┘ │
└─────────────────┴──────────────────────┴──────────────────┘
```

---

## API 参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `model` | `gpt-image-2` | 固定 |
| `prompt` | string | 提示词，最长 32000 字符 |
| `size` | `auto` \| `1024x1024` \| `1024x1536` \| `1536x1024` | 输出尺寸 |
| `quality` | `auto` \| `low` \| `medium` \| `high` | 画质等级 |
| `background` | `auto` \| `opaque` \| `transparent` | 背景类型 |
| `output_format` | `png` \| `jpeg` \| `webp` | 输出格式 |
| `output_compression` | 0–100 | 压缩率（仅 JPEG/WEBP） |
| `moderation` | `auto` \| `low` | 审核强度 |
| `n` | 1–10 | 生成数量 |

---

## 导入导出

### JSON 导出
选中历史记录 → 导出 JSON，包含完整生图参数与 base64 图片数据，可直接再导入。

### ZIP + Markdown 导出
压缩包内包含 `index.md` 索引文件（按序号排列、完整 prompt 与参数代码块）及对应的 `.png` 图片文件。

```markdown
### 001
一只坐在沙发上的橘猫，日系动画风格
\`\`\`
model      : gpt-image-2
size       : 1024x1536
quality    : high
...
\`\`\`
![](001.png)
```

### 导入
接受 PixelForge 导出的 JSON 文件，预览后导入到历史记录。

---

## 项目结构

```
src/
├── app/
│   ├── api/generate/route.ts   # 文生图 API Route
│   ├── layout.tsx              # 根布局 + 字体
│   ├── page.tsx                # 主页面（状态管理中枢）
│   ├── globals.css             # Tailwind + 点阵背景
│   └── v4.ts                   # UUID 生成
├── components/
│   ├── history-sidebar.tsx     # 历史侧边栏 + 管理/删除
│   ├── prompt-input.tsx        # 提示词输入
│   ├── image-upload.tsx        # 图片上传 + 历史选图
│   ├── parameter-controls.tsx  # 右侧参数面板
│   ├── generate-button.tsx     # 生成按钮
│   ├── result-display.tsx      # 结果展示 + Lightbox
│   ├── settings-modal.tsx      # API 设置弹窗
│   ├── settings-menu.tsx       # 齿轮下拉菜单
│   ├── export-dialog.tsx       # 导出对话框
│   ├── import-dialog.tsx       # 导入对话框
│   ├── delete-confirm-dialog.tsx # 删除确认弹窗
│   ├── info-popover.tsx        # 参数帮助浮窗
│   ├── tab-switcher.tsx        # T2I/I2I 切换
│   └── ui/                     # shadcn/ui 基础组件
├── hooks/
│   ├── use-settings.ts         # 设置 Hook
│   └── use-history.ts          # 历史 Hook
└── lib/
    ├── types.ts                # TypeScript 类型
    ├── settings.ts             # localStorage 设置
    ├── history.ts              # localStorage 历史
    └── utils.ts                # cn() 工具
```

---

## 设计系统

本项目采用 **PixelForge Sketch** 设计规范（详见 `STYLE_GUIDE.md.md`）：

- **配色** — 无彩色系（zinc）+ 琥珀强调
- **圆角** — 大 `rounded-xl`(12px) / 中 `rounded-lg`(8px) / 小 `rounded`(4px)
- **字体** — UI 用 Geist，数据/参数用 Geist Mono
- **背景** — 画布点阵 `radial-gradient` 16px 网格
- **组件状态** — 默认灰边框 → 悬停深边框 → 聚焦黑边框

---

## 许可

MIT
