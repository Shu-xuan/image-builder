# PixelForge UI 视觉风格与设计系统规范 (Sketch Beta)

本规范旨在为 **PixelForge** 生图聚合工具定义核心视觉语言[cite: 1]。整体风格灵感源自 `designprompts.dev/sketch`，核心理念为**“高精细度线框、低饱和度留白、技术感等宽强调”**，将生产力工具的质感与蓝图草稿的艺术感相结合。

---

## 1. 基础设计令牌 (Design Tokens)

### 1.1 颜色系统 (Color Palette)
系统采用无彩色系（Achromatic）为主，辅以极少量的状态颜色，模拟数位画布的纯粹感。

| 令牌名称 | 颜色值 (HEX) | 对应 Tailwind 类 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **Canvas BG** | `#FAFAFA` | `bg-zinc-50/50` | 页面总背景、结果输出底框 |
| **Panel BG** | `#FFFFFF` | `bg-white` | 侧边栏、参数面板、核心卡片 |
| **Border Muted**| `#E4E4E7` | `border-zinc-200` | 默认静态分界线、弱化边框 |
| **Border Hover**| `#A1A1AA` | `border-zinc-400` | 悬停状态下的交互边界 |
| **Border Focus**| `#000000` | `border-black` | 选中状态、焦点输入框边框 |
| **Text Main** | `#09090B` | `text-zinc-950` | 核心标题、正文文本 |
| **Text Muted**| `#71717A` | `text-zinc-500` | 副标题、参数标签、占位符 |
| **Accent Amber**| `#F59E0B` | `amber-500` | AI 推理中 (Thinking) 的状态点缀[cite: 1] |

### 1.2 圆角规范 (Border Radius)
采用硬朗的几何风，严禁使用过度圆润的形状。

*   **Container (大圆角): `12px` (`rounded-xl`)** —— 适用于主画布、主卡片面板、弹窗。
*   **Component (中圆角): `8px` (`rounded-lg`)** —— 适用于按钮、输入框、选项卡。
*   **Sub-element (小圆角): `4px` (`rounded`)** —— 适用于微型标签 (Badge)、下拉菜单项。

### 1.3 字体系统 (Typography)
*   **UI 界面字体**：优先使用 `Plus Jakarta Sans` 或 `Inter`。行高建议 `1.5` (`leading-relaxed`)。
*   **数据与指标字体 (Mono)**：强制使用 `JetBrains Mono` 或 `Geist Mono`。
    *   **适用场景**：参数数值、分辨率标签 (e.g., `1024x1024`)、种子数、Revised Prompt 区域[cite: 1]。

---

## 2. 核心特征规范 (Signature Elements)

### 2.1 画布点阵背景 (Dot Matrix)
主工作区背景需带有微型点阵，以增强“Sketch”设计的视觉隐喻。
```css
/* 实现参考 */
background-color: #fafafa;
background-image: radial-gradient(#e5e7eb 1px, transparent 1px);
background-size: 16px 16px;
```

### 2.2 线框与阴影 (Stroke & Shadows)
*   **线条优先**：放弃重度渐变，使用 `1px` 细线进行结构划分。
*   **微阴影**：仅在浮动组件（如侧边栏、SettingsModal）上使用极轻量的 `shadow-sm`。

---

## 3. 组件视觉状态 (Component States)

| 组件类型 | 静态 (Default) | 悬停 (Hover) | 激活/焦点 (Active/Focus) |
| :--- | :--- | :--- | :--- |
| **主按钮** | 黑底白字 | `bg-zinc-800` | 带有 `animate-pulse` 的加载态[cite: 1] |
| **参数卡片** | 白底 + 灰色边框 | 白底 + 黑色边框 | 浅灰底 + 黑色边框 |
| **输入框** | `border-zinc-200` | `border-zinc-300` | `border-black` (无发光外圈) |

---

## 4. 技术栈映射[cite: 1]
*   **框架**：Next.js 15 (App Router)
*   **样式**：Tailwind CSS 4
*   **组件库**：shadcn/ui (需根据本规范修改 `globals.css` 中的 radius 和 border 变量)
*   **图标**：Lucide React (Stroke Width 建议设为 1.5px 或 2px)