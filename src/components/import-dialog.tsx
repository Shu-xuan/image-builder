"use client";

import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileJson, AlertTriangle } from "lucide-react";
import { GenerationResult } from "@/lib/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (entries: GenerationResult[]) => void;
}

export function ImportDialog({ open, onOpenChange, onImport }: Props) {
  const [preview, setPreview] = useState<GenerationResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!Array.isArray(data)) throw new Error("格式错误：需要 JSON 数组");
        const validated = validateEntries(data);
        setPreview(validated);
        setError(null);
      } catch (e) {
        setError((e as Error).message || "JSON 解析失败");
        setPreview(null);
      }
    };
    reader.readAsText(file);
  }

  function handleImport() {
    if (!preview || preview.length === 0) return;
    onImport(preview);
    setPreview(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
    onOpenChange(false);
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setPreview(null);
      setError(null);
      if (inputRef.current) inputRef.current.value = "";
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[480px] rounded-xl border-zinc-200 p-5 gap-4">
        <DialogHeader className="border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-zinc-700" />
            <DialogTitle className="text-sm font-bold">导入历史记录</DialogTitle>
          </div>
        </DialogHeader>

        {!preview && (
          <div className="border-2 border-dashed border-zinc-200 hover:border-zinc-400 bg-white rounded-xl p-8 transition-all text-center group cursor-pointer relative">
            <input
              ref={inputRef}
              type="file"
              accept=".json"
              onChange={(e) => handleFile(e.target.files)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="space-y-2 pointer-events-none">
              <div className="w-10 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
                <FileJson className="w-5 h-5 text-zinc-500" />
              </div>
              <div className="text-xs font-medium text-zinc-700">
                点击选择 JSON 文件
              </div>
              <div className="text-[11px] text-zinc-400 mono">
                仅接受 PixelForge 导出的 JSON 格式
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}

        {preview && (
          <>
            <div className="space-y-1">
              <div className="text-[11px] font-medium text-zinc-500 mono uppercase tracking-wider">
                预览 — {preview.length} 条记录
              </div>
              <div className="max-h-[200px] overflow-y-auto space-y-1">
                {preview.map((e, i) => (
                  <div
                    key={e.id}
                    className="text-xs text-zinc-600 px-2 py-1.5 bg-zinc-50 rounded-lg line-clamp-1"
                  >
                    <span className="mono text-zinc-400 mr-1">#{i + 1}</span>
                    {e.prompt}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenChange(false)}
                className="text-xs border-zinc-200 rounded-lg h-auto py-1.5 px-3 cursor-pointer"
              >
                取消
              </Button>
              <Button
                size="sm"
                onClick={handleImport}
                className="text-xs bg-black hover:bg-zinc-800 text-white rounded-lg h-auto py-1.5 px-3 cursor-pointer"
              >
                导入 {preview.length} 条记录
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function validateEntries(data: unknown[]): GenerationResult[] {
  return data.map((item, i) => {
    const entry = item as Record<string, unknown>;
    if (!entry.id || !entry.prompt || !entry.images) {
      throw new Error(`第 ${i + 1} 条记录缺少必要字段 (id/prompt/images)`);
    }
    return entry as unknown as GenerationResult;
  });
}
