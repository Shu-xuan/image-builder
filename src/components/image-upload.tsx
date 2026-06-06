"use client";

import { useState, useRef } from "react";
import { UploadCloud, X, Images } from "lucide-react";

interface Props {
  disabled?: boolean;
  onFile: (file: File | null) => void;
  historyImages?: { id: string; prompt: string; imageBase64: string }[];
  onSelectHistory?: (base64: string) => void;
}

export function ImageUpload({ disabled, onFile, historyImages, onSelectHistory }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [source, setSource] = useState<"file" | "history" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert("文件大小不能超过 20MB");
      return;
    }
    onFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
      setSource("file");
    };
    reader.readAsDataURL(file);
  }

  function handleRemove() {
    onFile(null);
    setPreview(null);
    setSource(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleHistoryClick(base64: string) {
    onFile(null);
    if (inputRef.current) inputRef.current.value = "";
    onSelectHistory?.(base64);
    setPreview(`data:image/png;base64,${base64}`);
    setSource("history");
  }

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mono">
        Reference Image / 参考图片
      </label>

      <div className="flex gap-3 h-[220px]">
        {/* 左侧：历史生图库 */}
        <div className="w-1/2 bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 border-b border-zinc-100 flex items-center gap-1.5 shrink-0">
            <Images className="w-3.5 h-3.5 text-zinc-400" />
            <span className="text-[11px] font-medium text-zinc-500 mono">
              历史生图
            </span>
            <span className="text-[10px] text-zinc-400 mono ml-auto">
              {historyImages?.length ?? 0}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {(!historyImages || historyImages.length === 0) ? (
              <div className="flex items-center justify-center h-full text-[11px] text-zinc-400">
                暂无可用历史图片
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {historyImages.map((h) => (
                  <button
                    key={h.id}
                    disabled={disabled}
                    onClick={() => handleHistoryClick(h.imageBase64)}
                    className="aspect-square rounded-lg border border-zinc-200 hover:border-zinc-400 bg-white overflow-hidden transition-all cursor-pointer group/hist"
                    title={h.prompt}
                  >
                    <img
                      src={`data:image/png;base64,${h.imageBase64}`}
                      className="w-full h-full object-cover"
                      alt={h.prompt}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 右侧：本地选择 */}
        <div className="w-1/2">
          {!preview ? (
            <div className="h-full border-2 border-dashed border-zinc-200 hover:border-zinc-400 bg-white rounded-xl transition-all text-center group cursor-pointer relative flex flex-col items-center justify-center">
              <input
                ref={inputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={disabled}
                onChange={(e) => handleFile(e.target.files)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="space-y-2 pointer-events-none px-4">
                <div className="w-10 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
                  <UploadCloud className="w-5 h-5 text-zinc-500" />
                </div>
                <div className="text-xs font-medium text-zinc-700">
                  本地上传
                </div>
                <div className="text-[11px] text-zinc-400 mono">
                  PNG, JPEG, WEBP ≤ 20MB
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full border-2 border-dashed border-zinc-200 bg-white rounded-xl transition-all text-center relative flex items-center justify-center p-4">
              <img
                src={preview}
                className="max-h-full max-w-full rounded-lg object-contain shadow-sm border border-zinc-200"
                alt="预览"
              />
              <button
                onClick={handleRemove}
                className="absolute top-2 right-2 p-1 bg-black/80 text-white rounded-full hover:bg-black cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] text-zinc-400 mono bg-white/80 px-2 py-0.5 rounded">
                {source === "history" ? "来自历史记录" : "本地文件"}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
