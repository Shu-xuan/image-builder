"use client";

import { RefreshCw } from "lucide-react";
import {
  GenerationParams,
  ImageSize,
  ThinkingLevel,
  ImageQuality,
  OutputFormat,
  BackgroundType,
  ModerationLevel,
} from "@/lib/types";
import { InfoPopover } from "@/components/info-popover";

interface Props {
  params: GenerationParams;
  onChange: (patch: Partial<GenerationParams>) => void;
  disabled?: boolean;
}

const SIZES: { key: ImageSize; ratio: string }[] = [
  { key: "auto", ratio: "auto" },
  { key: "1024x1024", ratio: "1:1" },
  { key: "1024x1536", ratio: "2:3" },
  { key: "1536x1024", ratio: "3:2" },
];

const QUALITY: { key: ImageQuality; label: string }[] = [
  { key: "auto", label: "Auto" },
  { key: "low", label: "Low" },
  { key: "medium", label: "Med" },
  { key: "high", label: "High" },
];

const THINKING: { key: ThinkingLevel; label: string }[] = [
  { key: "off", label: "Off" },
  { key: "low", label: "Low" },
  { key: "medium", label: "Med" },
  { key: "high", label: "High" },
];

const FORMATS: { key: OutputFormat; label: string }[] = [
  { key: "png", label: "PNG (无损)" },
  { key: "jpeg", label: "JPEG (高规格)" },
  { key: "webp", label: "WebP (极速)" },
];

const BACKGROUNDS: { key: BackgroundType; label: string }[] = [
  { key: "auto", label: "Auto" },
  { key: "opaque", label: "不透明" },
  { key: "transparent", label: "透明" },
];

const MODERATION: { key: ModerationLevel; label: string }[] = [
  { key: "auto", label: "Auto" },
  { key: "low", label: "Low" },
];

export function ParameterControls({ params, onChange, disabled }: Props) {
  function handleSizeClick(key: ImageSize) {
    if (params.size === key) {
      onChange({ size: undefined });
    } else {
      onChange({ size: key });
    }
  }

  function handleQualityClick(key: ImageQuality) {
    if (params.quality === key) {
      onChange({ quality: undefined });
    } else {
      onChange({ quality: key });
    }
  }

  function handleThinkingClick(key: ThinkingLevel) {
    if (params.thinking === key) {
      onChange({ thinking: undefined });
    } else {
      onChange({ thinking: key });
    }
  }

  function handleBackgroundClick(key: BackgroundType) {
    if (params.background === key) {
      onChange({ background: undefined });
    } else {
      onChange({ background: key });
    }
  }

  function handleModerationClick(key: ModerationLevel) {
    if (params.moderation === key) {
      onChange({ moderation: undefined });
    } else {
      onChange({ moderation: key });
    }
  }

  return (
    <div className="w-80 bg-white border-l border-zinc-200 h-full overflow-y-auto p-5 space-y-6 shrink-0 z-10 shadow-sm">


      {/* Size */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Aspect Ratio / 尺寸</span>
          <InfoPopover content={"auto — 由模型自动选择最佳比例\n1024x1024 — 正方形 1:1\n1024x1536 — 竖图 2:3\n1536x1024 — 横图 3:2\n\n再次点击已选项可取消设置。"} />
        </label>
        <div className="grid grid-cols-4 gap-2">
          {SIZES.map((s) => (
            <button
              key={s.key}
              disabled={disabled}
              onClick={() => handleSizeClick(s.key)}
              className={`p-3 border rounded-lg text-center transition-all cursor-pointer ${
                params.size === s.key
                  ? "border-black bg-zinc-50"
                  : "border-zinc-200 hover:border-zinc-400 bg-white"
              }`}
            >
              <div className="w-10 h-8 mx-auto border-2 border-zinc-400 rounded bg-white/50 flex items-center justify-center text-[10px] mono font-bold">
                {s.ratio}
              </div>
            </button>
          ))}
        </div>
      </div>

      <hr className="border-zinc-100" />

      {/* Thinking */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
            Thinking / 推理深度
            <InfoPopover content={"控制 gpt-image-2 在生成前的思考与规划深度。\n\nOff — 跳过推理，直接生图（最快）\nLow — 快速构思，适合简单场景\nMedium — 平衡速度与质量（推荐）\nHigh — 深度推理，适合复杂多语言排版\n\n再次点击已选项可取消。"} />
          </label>
          <span className="text-[10px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-medium mono">
            {params.thinking
              ? params.thinking.charAt(0).toUpperCase() + params.thinking.slice(1)
              : "Off"}
          </span>
        </div>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-4 text-center border border-zinc-200">
          {THINKING.map((t) => (
            <button
              key={t.key}
              disabled={disabled}
              onClick={() => handleThinkingClick(t.key)}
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
          <span>Quality / 画质</span>
          <InfoPopover content={"决定图像的细节丰富度和渲染精度。\n\nAuto — 模型自动选择合适质量\nLow — 快速出图，适合预览\nMedium — 日常使用，均衡速度与质量\nHigh — 最高画质，适合最终成品（约 2 倍耗时）\n\n再次点击已选项可取消。"} />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-4 text-center border border-zinc-200">
          {QUALITY.map((q) => (
            <button
              key={q.key}
              disabled={disabled}
              onClick={() => handleQualityClick(q.key)}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.quality === q.key
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      <hr className="border-zinc-100" />

      {/* Background */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Background / 背景类型</span>
          <InfoPopover content={"控制生成图片的背景类型。\n\nAuto — 模型自动选择\n不透明 — 普通不透明背景\n透明 — 透明背景，需配合 PNG 或 WEBP 格式使用\n\n再次点击已选项可取消。"} />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-3 text-center border border-zinc-200">
          {BACKGROUNDS.map((b) => (
            <button
              key={b.key}
              disabled={disabled}
              onClick={() => handleBackgroundClick(b.key)}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.background === b.key
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Output Format */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Output Format / 输出格式</span>
          <InfoPopover content={"生成图片的文件格式。\n\nPNG — 无损压缩，画质最高但文件较大\nJPEG — 有损压缩，体积小适合分享\nWebP — 兼顾质量与体积，适合网页\n\n再次点击已选项可取消。"} />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-3 text-center border border-zinc-200">
          {FORMATS.map((f) => (
            <button
              key={f.key}
              disabled={disabled}
              onClick={() => {
                if (params.output_format === f.key) {
                  onChange({ output_format: undefined });
                } else {
                  onChange({ output_format: f.key });
                }
              }}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.output_format === f.key
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Output Compression */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Compression / 压缩率</span>
          <InfoPopover content={"图片压缩率，仅对 JPEG 和 WEBP 格式生效。\n\n0-100 整数。数值越高，文件越大、质量越好。\n留空则使用 API 默认压缩率。"} />
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            max={100}
            disabled={disabled}
            value={params.output_compression ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") {
                onChange({ output_compression: undefined });
              } else {
                const n = parseInt(v);
                if (!isNaN(n) && n >= 0 && n <= 100) {
                  onChange({ output_compression: n });
                }
              }
            }}
            className="flex-1 text-xs mono bg-white border border-zinc-200 rounded-lg p-2 outline-none focus:border-black"
            placeholder="0–100，留空为默认"
          />
        </div>
      </div>

      {/* Seed */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-zinc-700 flex items-center gap-1">
          <span>Seed / 随机种子</span>
          <InfoPopover content={"控制生成随机性的整数。\n\n相同种子 + 相同 prompt 会得到风格相似的图片。\n留空则完全随机。\n点击 Shuffle 可自动生成一个新种子。"} />
        </label>
        <div className="flex gap-2">
          <input
            type="number"
            disabled={disabled}
            value={params.seed ?? ""}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") {
                onChange({ seed: undefined });
              } else {
                const n = parseInt(v);
                if (!isNaN(n)) onChange({ seed: n });
              }
            }}
            className="flex-1 text-xs mono bg-white border border-zinc-200 rounded-lg p-2 outline-none focus:border-black"
            placeholder="留空为随机"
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
          <span>Safety / 审核强度</span>
          <InfoPopover content={"控制 OpenAI 内容审核过滤的严格程度。\n\nAuto — 智能均衡安全与创意（推荐）\nLow — 放宽限制，仅拦截极端违规内容\n\n再次点击已选项可取消。"} />
        </label>
        <div className="bg-zinc-100 p-0.5 rounded-lg grid grid-cols-2 text-center border border-zinc-200">
          {MODERATION.map((m) => (
            <button
              key={m.key}
              disabled={disabled}
              onClick={() => handleModerationClick(m.key)}
              className={`py-1 text-xs font-medium rounded-md transition-all ${
                params.moderation === m.key
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-black"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
