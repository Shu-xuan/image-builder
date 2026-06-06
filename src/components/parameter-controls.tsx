"use client";

import { RefreshCw } from "lucide-react";
import {
  GenerationParams,
  ImageSize,
  ThinkingLevel,
  ImageQuality,
  OutputFormat,
  ModerationLevel,
} from "@/lib/types";
import { InfoPopover } from "@/components/info-popover";

interface Props {
  params: GenerationParams;
  onChange: (patch: Partial<GenerationParams>) => void;
  disabled?: boolean;
}

const MAIN_SIZES: { key: ImageSize; label: string; ratio: string }[] = [
  { key: "1008x1792", label: "1008×1792", ratio: "9:16" },
  { key: "1024x1024", label: "1024²", ratio: "1:1" },
  { key: "1792x1008", label: "1792×1008", ratio: "16:9" },
  { key: "1024x1360", label: "1024×1360", ratio: "3:4" },
];

const MORE_SIZES: ImageSize[] = [
  "1360x1024",
  "1024x1536",
  "1536x1024",
  "2000x1000",
  "1000x2000",
  "2000x667",
  "667x2000",
];

const THINKING: { key: ThinkingLevel; label: string }[] = [
  { key: "off", label: "Off" },
  { key: "low", label: "Low" },
  { key: "medium", label: "Med" },
  { key: "high", label: "High" },
];

const QUALITY: ImageQuality[] = ["low", "medium", "high"];

export function ParameterControls({ params, onChange, disabled }: Props) {
  return (
    <div className="w-80 bg-white border-l border-zinc-200 h-full overflow-y-auto p-5 space-y-6 shrink-0 z-10 shadow-sm">
      <div className="text-xs font-bold uppercase tracking-wider text-zinc-400 mono">
        Engine Parameters
      </div>

      {/* Size */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Aspect Ratio / 尺寸分辨率</span>
          <InfoPopover content="选择生成图片的宽高比例与分辨率。所有尺寸均为 16 的倍数，符合 gpt-image-2 原生约束。竖屏比例适合手机壁纸/海报。" />
        </label>
        <div className="grid grid-cols-4 gap-2">
          {MAIN_SIZES.map((s) => (
            <button
              key={s.key}
              disabled={disabled}
              onClick={() => onChange({ size: s.key })}
              className={`p-2 border rounded-lg text-center transition-all cursor-pointer ${
                params.size === s.key
                  ? "border-black bg-zinc-50"
                  : "border-zinc-200 hover:border-zinc-400 bg-white"
              }`}
            >
              <div className="w-5 h-5 mx-auto border-2 border-zinc-400 rounded bg-white/50 mb-1 flex items-center justify-center text-[9px] mono font-bold">
                {s.ratio}
              </div>
              <span className="text-[10px] mono block text-zinc-700">{s.label}</span>
            </button>
          ))}
        </div>
        <select
          disabled={disabled}
          value={params.size}
          onChange={(e) => onChange({ size: e.target.value as ImageSize })}
          className="w-full text-xs bg-zinc-50 border border-zinc-200 rounded-lg p-2 mt-1 outline-none focus:border-zinc-400 mono"
        >
          <option value="">更多分辨率...</option>
          {MORE_SIZES.map((s) => {
            const [w, h] = s.split("x");
            const r = parseInt(w) / parseInt(h);
            const desc = r > 1.5 ? "超宽" : r > 1 ? "横屏" : "竖屏";
            return (
              <option key={s} value={s}>
                {s} ({desc})
              </option>
            );
          })}
        </select>
      </div>

      <hr className="border-zinc-100" />

      {/* Thinking */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
            Thinking Budget / 内置推理
            <InfoPopover content="控制 gpt-image-2 在生成图片前的思考与规划深度。Off 跳过规划直接生图（最快）；Low 快速构思；Medium 平衡规划（推荐）；High 深度推理，适合复杂多语言排版。" />
          </label>
          <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-medium mono">
            {params.thinking.charAt(0).toUpperCase() + params.thinking.slice(1)}
          </span>
        </div>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-4 text-center border border-zinc-200">
          {THINKING.map((t) => (
            <button
              key={t.key}
              disabled={disabled}
              onClick={() => onChange({ thinking: t.key })}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.thinking === t.key
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Quality */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Render Quality / 渲染质量</span>
          <InfoPopover content="决定图像的细节丰富度和渲染精度。Low 快速出图适合预览；Medium 日常使用；High 最高质量适合最终成品，但耗时约 2 倍。" />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-3 text-center border border-zinc-200">
          {QUALITY.map((q) => (
            <button
              key={q}
              disabled={disabled}
              onClick={() => onChange({ quality: q })}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.quality === q
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {q.charAt(0).toUpperCase() + q.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <hr className="border-zinc-100" />

      {/* Output Format */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Output Format / 输出格式</span>
          <InfoPopover content="生成图片的文件格式。PNG 无损但文件较大；JPEG 有损压缩体积小；WebP 兼顾质量与体积，适合网页使用。" />
        </label>
        <select
          disabled={disabled}
          value={params.output_format}
          onChange={(e) => onChange({ output_format: e.target.value as OutputFormat })}
          className="w-full text-xs bg-white border border-zinc-200 rounded-lg p-2 outline-none focus:border-zinc-400 mono"
        >
          <option value="png">image/png (无损压缩)</option>
          <option value="jpeg">image/jpeg (高规格)</option>
          <option value="webp">image/webp (极速网络)</option>
        </select>
      </div>

      {/* Seed */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Random Seed / 采样种子</span>
          <InfoPopover content="控制生成随机性的整数。相同 Seed + 相同 prompt 会得到相似结果。设为 0 或留空则完全随机。点击 Shuffle 可自动生成新种子。" />
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            disabled={disabled}
            value={params.seed}
            onChange={(e) => onChange({ seed: parseInt(e.target.value) || 0 })}
            className="flex-1 text-xs mono bg-white border border-zinc-200 rounded-lg p-2 outline-none focus:border-black"
            placeholder="任意有效 32 位整数"
          />
          <button
            disabled={disabled}
            onClick={() => onChange({ seed: Math.floor(Math.random() * 1000000) })}
            className="text-[11px] text-zinc-500 hover:text-black flex items-center gap-0.5 mono cursor-pointer px-2 border border-zinc-200 rounded-lg hover:border-zinc-400 bg-white shrink-0"
          >
            <RefreshCw className="w-2.5 h-2.5" />
            Shuffle
          </button>
        </div>
      </div>

      {/* Moderation */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Safety Filter / 敏感审核拦截强度</span>
          <InfoPopover content="控制 OpenAI 内容审核过滤的严格程度。Auto（默认）智能均衡安全与创意；Low 放宽限制，仅拦截极端违规内容。" />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-2 text-center border border-zinc-200">
          <button
            disabled={disabled}
            onClick={() => onChange({ moderation: "auto" })}
            className={`py-1 text-xs font-medium rounded-md transition-all ${
              params.moderation === "auto"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-black"
            }`}
          >
            Auto
          </button>
          <button
            disabled={disabled}
            onClick={() => onChange({ moderation: "low" })}
            className={`py-1 text-xs font-medium rounded-md transition-all ${
              params.moderation === "low"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-black"
            }`}
          >
            Low
          </button>
        </div>
      </div>
    </div>
  );
}
