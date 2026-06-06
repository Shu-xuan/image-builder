"use client";

import { useState } from "react";
import { Image, Copy, Download, PictureInPicture, X } from "lucide-react";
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
          {/* Idle */}
          {status === "idle" && (
            <div className="text-center space-y-1.5">
              <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center mx-auto text-zinc-400">
                <PictureInPicture className="w-4 h-4" />
              </div>
              <p className="text-xs text-zinc-400 font-medium">暂无生成的影像成果</p>
            </div>
          )}

          {/* Loading */}
          {status === "loading" && (
            <div className="text-center space-y-3">
              <div className="w-6 h-6 border-2 border-zinc-300 border-t-black rounded-full animate-spin mx-auto" />
              <div className="text-xs text-zinc-500 mono">gpt-image-2 Thinking &amp; Rendering...</div>
            </div>
          )}

          {/* Error */}
          {status === "error" && (
            <div className="text-center space-y-2">
              <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center mx-auto">
                <span className="text-red-400 font-bold text-sm">!</span>
              </div>
              <p className="text-xs text-red-500 font-medium">{error}</p>
            </div>
          )}

          {/* Success */}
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
              <div>
                {result.params.seed != null && (
                  <div>
                    SEED: <span className="text-zinc-800 font-medium">{result.params.seed}</span>
                  </div>
                )}
              </div>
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
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={getImageSrc(result)}
            alt={result.prompt}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      )}
    </>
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
