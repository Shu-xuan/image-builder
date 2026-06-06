"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckSquare, Square, FileJson, FileArchive } from "lucide-react";
import { GenerationResult } from "@/lib/types";
import JSZip from "jszip";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: GenerationResult[];
}

export function ExportDialog({ open, onOpenChange, entries }: Props) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isExporting, setIsExporting] = useState(false);

  const allSelected = entries.length > 0 && selectedIds.size === entries.length;

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(entries.map((e) => e.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function exportJSON() {
    const selected = entries.filter((e) => selectedIds.has(e.id));
    if (selected.length === 0) return;
    setIsExporting(true);
    const data = selected.map((e) => ({
      id: e.id,
      prompt: e.prompt,
      model: e.model,
      mode: e.mode,
      params: e.params,
      images: e.images,
      createdAt: e.createdAt,
    }));
    downloadFile(
      `pixelforge-export-${Date.now()}.json`,
      JSON.stringify(data, null, 2),
      "application/json"
    );
    setIsExporting(false);
    onOpenChange(false);
  }

  async function exportZIP() {
    const selected = entries.filter((e) => selectedIds.has(e.id));
    if (selected.length === 0) return;
    setIsExporting(true);

    const zip = new JSZip();
    const lines: string[] = [
      "# PixelForge Export",
      `> ${new Date().toLocaleString("zh-CN")}`,
      `> 共 ${selected.length} 条记录`,
      "",
    ];

    for (let i = 0; i < selected.length; i++) {
      const e = selected[i];
      const idx = String(i + 1).padStart(3, "0");
      const fmt = e.params.output_format ?? "png";

      lines.push(
        `---`,
        "",
        `### ${idx}`,
        "",
        e.prompt,
        "",
        "```",
        `model      : ${e.model}`,
        `mode       : ${e.mode}`,
        `size       : ${e.params.size ?? "-"}`,
        `quality    : ${e.params.quality ?? "-"}`,
        `format     : ${fmt}`,
        `thinking   : ${e.params.thinking ?? "-"}`,
        `background : ${e.params.background ?? "-"}`,
        `moderation : ${e.params.moderation ?? "-"}`,
        `seed       : ${e.params.seed ?? "-"}`,
        `compression: ${e.params.output_compression ?? "-"}`,
        `created    : ${new Date(e.createdAt).toLocaleString("zh-CN")}`,
        "```",
        "",
        `![](${idx}.${fmt})`,
        ""
      );

      const b64 = e.images[0]?.b64_json;
      if (b64) {
        zip.file(`${idx}.${fmt}`, b64, { base64: true });
      }
    }

    zip.file("index.md", lines.join("\n"));
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pixelforge-export-${Date.now()}.zip`;
    a.click();
    URL.revokeObjectURL(url);

    setIsExporting(false);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[500px] max-h-[80vh] rounded-xl border-zinc-200 p-0 gap-0">
        <DialogHeader className="px-5 py-4 border-b border-zinc-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileArchive className="w-4 h-4 text-zinc-700" />
              <DialogTitle className="text-sm font-bold">导出历史记录</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="px-5 py-2 border-b border-zinc-100 flex items-center justify-between">
          <button
            onClick={toggleAll}
            className="text-[11px] mono text-zinc-500 hover:text-black flex items-center gap-1 cursor-pointer"
          >
            {allSelected ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
            全选
          </button>
          <span className="text-[11px] text-zinc-400 mono">
            已选 {selectedIds.size} / {entries.length}
          </span>
        </div>

        <div className="px-5 py-2 max-h-[40vh] overflow-y-auto space-y-1">
          {entries.length === 0 ? (
            <p className="text-xs text-zinc-400 py-4 text-center">暂无历史记录可供导出</p>
          ) : (
            entries.map((e) => (
              <button
                key={e.id}
                onClick={() => toggleOne(e.id)}
                className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer text-left"
              >
                {selectedIds.has(e.id) ? (
                  <CheckSquare className="w-3.5 h-3.5 text-black shrink-0" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                )}
                <span className="text-xs text-zinc-600 line-clamp-1 leading-relaxed">
                  {e.prompt}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-5 py-4 border-t border-zinc-100 flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs border-zinc-200 rounded-lg h-auto py-1.5 px-3 cursor-pointer"
          >
            取消
          </Button>
          <Button
            size="sm"
            onClick={exportJSON}
            disabled={selectedIds.size === 0 || isExporting}
            className="text-xs bg-black hover:bg-zinc-800 text-white rounded-lg h-auto py-1.5 px-3 cursor-pointer disabled:opacity-40"
          >
            <FileJson className="w-3.5 h-3.5 mr-1" />
            导出 JSON
          </Button>
          <Button
            size="sm"
            onClick={exportZIP}
            disabled={selectedIds.size === 0 || isExporting}
            className="text-xs bg-black hover:bg-zinc-800 text-white rounded-lg h-auto py-1.5 px-3 cursor-pointer disabled:opacity-40"
          >
            <FileArchive className="w-3.5 h-3.5 mr-1" />
            导出 ZIP + MD
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
