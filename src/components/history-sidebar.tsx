"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Settings, X } from "lucide-react";
import { GenerationResult } from "@/lib/types";

interface Props {
  entries: GenerationResult[];
  onSelect: (entry: GenerationResult) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  onOpenSettings: () => void;
}

export function HistorySidebar({ entries, onSelect, onDelete, onClear, onOpenSettings }: Props) {
  return (
    <aside className="w-72 bg-white border-r border-zinc-200 flex flex-col h-full shrink-0 z-10 shadow-sm">
      <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-black flex items-center justify-center text-white font-bold text-xs">
            &Sigma;
          </div>
          <h1 className="font-bold text-sm tracking-tight">
            PixelForge{" "}
            <span className="text-xs font-normal text-zinc-400">v1.0</span>
          </h1>
        </div>
        <button
          onClick={onOpenSettings}
          className="p-1.5 text-zinc-500 hover:text-black hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
          title="API 设置"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="p-3 pb-1">
          <div className="text-[11px] font-semibold text-zinc-400 px-2 uppercase tracking-wider mono mb-1">
            Recent Generations ({entries.length})
          </div>
        </div>
        <ScrollArea className="h-[calc(100vh-180px)] px-3">
          <div className="space-y-2 pb-3">
            {entries.length === 0 && (
              <p className="text-xs text-zinc-400 px-2 py-4 text-center leading-relaxed">
                暂无生成记录，
                <br />
                输入提示词开始创作
              </p>
            )}
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="relative group/item"
              >
                <button
                  onClick={() => onSelect(entry)}
                  className="w-full p-2.5 rounded-lg border border-transparent hover:bg-white hover:border-zinc-300 transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center justify-between text-[11px] mono text-zinc-400 mb-1">
                    <span className="px-1.5 py-0.5 bg-zinc-100 text-zinc-700 rounded font-medium">
                      {entry.mode === "text-to-image" ? "T2I" : "I2I"}
                    </span>
                    <span>{formatRelativeTime(entry.createdAt)}</span>
                  </div>
                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {entry.prompt}
                  </p>
                  <div className="mt-2 flex gap-1 text-[10px] mono text-zinc-400 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    <span>{entry.params.size.replace("x", "×")}</span>
                    <span>·</span>
                    <span>
                      {entry.params.quality.charAt(0).toUpperCase() +
                        entry.params.quality.slice(1)}
                    </span>
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(entry.id);
                  }}
                  className="absolute top-2 right-2 p-1 rounded-md text-zinc-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/item:opacity-100 transition-all cursor-pointer"
                  title="删除此记录"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {entries.length > 0 && (
        <div className="p-2 border-t border-zinc-100">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="w-full text-[10px] mono text-zinc-400 hover:text-zinc-600 h-auto py-1 cursor-pointer"
          >
            Clear All History
          </Button>
        </div>
      )}

      <div className="p-3 bg-zinc-50 border-t border-zinc-200 text-xs mono text-zinc-500 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>gpt-image-2</span>
        </div>
        <span className="text-[10px] bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-600">
          Local Cache
        </span>
      </div>
    </aside>
  );
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
