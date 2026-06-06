"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Image, Copy, Download, PictureInPicture, X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { GenerationResult } from "@/lib/types";

type Status = "idle" | "loading" | "success" | "error";

interface Props {
  status: Status;
  result: GenerationResult | null;
  error: string | null;
}

export function ResultDisplay({ status, result, error }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <>
      <div className="border border-zinc-200 bg-white rounded-xl overflow-hidden shadow-sm flex flex-col">
        {/* Toolbar */}
        <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-2 font-medium">
            <Image className="w-3.5 h-3.5 text-zinc-400" />
            <span>Output Console</span>
          </div>
          {status === "success" && result && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => copyImageBase64(result.images[0]?.b64_json)}
                className="p-1 hover:bg-zinc-200 rounded text-zinc-600 cursor-pointer"
                title="复制 Base64"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => downloadImage(result)}
                className="p-1 hover:bg-zinc-200 rounded text-zinc-600 cursor-pointer"
                title="下载原图"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-8 bg-zinc-50/50 min-h-[350px] flex items-center justify-center relative overflow-hidden">
          {status === "idle" && (
            <div className="text-center space-y-1.5">
              <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center mx-auto text-zinc-400">
                <PictureInPicture className="w-4 h-4" />
              </div>
              <p className="text-xs text-zinc-400 font-medium">暂无生成的影像成果</p>
            </div>
          )}

          {status === "loading" && (
            <div className="text-center space-y-3">
              <div className="w-6 h-6 border-2 border-zinc-300 border-t-black rounded-full animate-spin mx-auto" />
              <div className="text-xs text-zinc-500 mono">gpt-image-2 Thinking &amp; Rendering...</div>
            </div>
          )}

          {status === "error" && (
            <div className="text-center space-y-2">
              <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center mx-auto">
                <span className="text-red-400 font-bold text-sm">!</span>
              </div>
              <p className="text-xs text-red-500 font-medium">{error}</p>
            </div>
          )}

          {status === "success" && result && (
            <div className="w-full flex flex-col items-center">
              <img
                src={getImageSrc(result)}
                alt={result.prompt}
                onClick={() => setLightboxOpen(true)}
                className="max-w-full max-h-[400px] object-contain rounded-lg shadow-md border border-zinc-200 bg-white cursor-zoom-in hover:shadow-lg transition-shadow"
              />
            </div>
          )}
        </div>

        {/* InfoBar */}
        {status === "success" && result && (
          <div className="px-4 py-3 bg-zinc-50 border-t border-zinc-200 text-xs space-y-2">
            <div className="flex flex-wrap gap-4 text-zinc-500 mono text-[11px]">
              <div>
                MODEL: <span className="text-zinc-800 font-medium">{result.model}</span>
              </div>
              {result.params.seed != null && (
                <div>
                  SEED: <span className="text-zinc-800 font-medium">{result.params.seed}</span>
                </div>
              )}
            </div>
            {result.images[0]?.revised_prompt && (
              <div className="p-2 bg-white rounded border border-zinc-150 text-[11px] text-zinc-500 italic">
                <span className="font-bold text-zinc-700 not-italic mono uppercase tracking-wider text-[10px] mr-1 block">
                  Revised Prompt:
                </span>
                {result.images[0].revised_prompt}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && result && (
        <Lightbox
          src={getImageSrc(result)}
          alt={result.prompt}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}

function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const posStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const MIN_SCALE = 0.2;
  const MAX_SCALE = 8;

  const clampScale = (v: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));

  function reset() {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }

  // 接管滚轮：Ctrl+滚轮时阻止页面缩放，所有滚轮都对图片生效
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.85 : 1.15;
      setScale((prev) => clampScale(prev * factor));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function handleMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
    posStart.current = { ...position };
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPosition({
      x: posStart.current.x + dx,
      y: posStart.current.y + dy,
    });
  }

  function handleMouseUp() {
    setIsDragging(false);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "0" || e.key === "r") reset();
      if (e.key === "=" || e.key === "+") setScale((s) => clampScale(s * 1.3));
      if (e.key === "-") setScale((s) => clampScale(s * 0.7));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black/75 select-none"
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* 关闭 */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors z-10 cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      {/* 缩放控件 */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-white/10 backdrop-blur-sm rounded-lg p-1">
        <button
          onClick={(e) => { e.stopPropagation(); setScale((s) => clampScale(s * 0.7)); }}
          className="p-1.5 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
          title="缩小 (-)"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-white text-[11px] mono px-1 min-w-[40px] text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); setScale((s) => clampScale(s * 1.3)); }}
          className="p-1.5 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
          title="放大 (+)"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); reset(); }}
          className="p-1.5 hover:bg-white/20 text-white rounded transition-colors cursor-pointer"
          title="重置 (0)"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* 图片 */}
      <div
        className="w-full h-full flex items-center justify-center overflow-hidden"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={(e) => {
          if (!isDragging) e.stopPropagation();
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? "none" : "transform 0.15s ease-out",
          }}
          className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl origin-center"
        />
      </div>
    </div>
  );
}

function copyImageBase64(b64?: string) {
  if (!b64) return;
  navigator.clipboard.writeText(b64).catch(() => {});
}

function downloadImage(result: GenerationResult) {
  const image = result.images[0];
  if (!image) return;
  const link = document.createElement("a");
  link.download = `${result.id}.${result.params.output_format}`;
  link.href = image.url ?? `data:image/${result.params.output_format};base64,${image.b64_json}`;
  link.click();
}

function getImageSrc(result: GenerationResult) {
  const image = result.images[0];
  if (!image) return "";
  if ("url" in image && image.url) return image.url;
  return `data:image/${result.params.output_format};base64,${image.b64_json}`;
}
