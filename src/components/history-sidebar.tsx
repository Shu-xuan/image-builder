"use client";

import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { X, Trash2, CheckSquare, Square } from "lucide-react";
import { GenerationResult } from "@/lib/types";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { SettingsMenu } from "@/components/settings-menu";

interface Props {
  entries: GenerationResult[];
  onSelect: (entry: GenerationResult) => void;
  onDelete: (id: string) => void;
  onBatchDelete: (ids: string[]) => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onOpenImport: () => void;
}

export function HistorySidebar({
  entries,
  onSelect,
  onDelete,
  onBatchDelete,
  onOpenSettings,
  onOpenExport,
  onOpenImport,
}: Props) {
  const [isManaging, setIsManaging] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<GenerationResult | null>(null);

  const allSelected = entries.length > 0 && selectedIds.size === entries.length;

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(entries.map((e) => e.id)));
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleBatchDelete() {
    if (selectedIds.size === 0) return;
    onBatchDelete([...selectedIds]);
    setSelectedIds(new Set());
    setIsManaging(false);
  }

  function exitManaging() {
    setIsManaging(false);
    setSelectedIds(new Set());
  }

  function handleSingleDelete() {
    if (!deleteTarget) return;
    onDelete(deleteTarget.id);
    setDeleteTarget(null);
  }

  return (
    <aside className="w-72 bg-white border-r border-zinc-200 flex flex-col h-full shrink-0 z-10 shadow-sm">
      {/* Logo bar */}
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
        <SettingsMenu
          onOpenSettings={onOpenSettings}
          onOpenExport={onOpenExport}
          onOpenImport={onOpenImport}
        />
      </div>

      {/* Header */}
      <div className="p-3 pb-1 flex items-center justify-between">
        <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mono">
          Recent ({entries.length})
        </div>
        {isManaging && (
          <button
            onClick={toggleSelectAll}
            className="text-[10px] mono text-zinc-500 hover:text-black flex items-center gap-1 cursor-pointer"
          >
            {allSelected ? (
              <CheckSquare className="w-3 h-3" />
            ) : (
              <Square className="w-3 h-3" />
            )}
            全选
          </button>
        )}
      </div>

      {/* List */}
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-2 pb-3">
          {entries.length === 0 && (
            <p className="text-xs text-zinc-400 px-2 py-4 text-center leading-relaxed">
              暂无生成记录，
              <br />
              输入提示词开始创作
            </p>
          )}
          {entries.map((entry) => (
            <div key={entry.id} className="relative group/item">
              <button
                onClick={() => {
                  if (isManaging) {
                    toggleSelect(entry.id);
                  } else {
                    onSelect(entry);
                  }
                }}
                className={`w-full p-2.5 rounded-lg border transition-all cursor-pointer text-left ${
                  isManaging && selectedIds.has(entry.id)
                    ? "border-black bg-zinc-50"
                    : "border-transparent hover:bg-white hover:border-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mono text-zinc-400 mb-1">
                  <span
                    className={`px-1.5 py-0.5 rounded font-medium ${
                      entry.mode === "text-to-image"
                        ? "bg-zinc-100 text-zinc-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {entry.mode === "text-to-image" ? "T2I" : "I2I"}
                  </span>
                  {isManaging && (
                    <span className="text-zinc-600">
                      {selectedIds.has(entry.id) ? (
                        <CheckSquare className="w-3.5 h-3.5" />
                      ) : (
                        <Square className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}
                </div>

                <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                  {entry.prompt}
                </p>

                <div className="mt-2 flex items-center justify-between">
                  <div className="flex gap-1 text-[10px] mono text-zinc-400 opacity-0 group-hover/item:opacity-100 transition-opacity">
                    {entry.params.size && (
                      <span>{entry.params.size.replace("x", "×")}</span>
                    )}
                    {entry.params.size && entry.params.quality && <span>·</span>}
                    {entry.params.quality && (
                      <span>
                        {entry.params.quality.charAt(0).toUpperCase() +
                          entry.params.quality.slice(1)}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] mono text-zinc-400">
                    {formatRelativeTime(entry.createdAt)}
                  </span>
                </div>
              </button>

              {/* Delete button */}
              {!isManaging && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(entry);
                  }}
                  className="absolute top-2 right-2 p-1 rounded-md text-zinc-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/item:opacity-100 transition-all cursor-pointer"
                  title="删除此记录"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Footer */}
      {entries.length > 0 && (
        <div className="p-2 border-t border-zinc-100 space-y-1">
          {isManaging ? (
            <div className="flex gap-1">
              <Button
                size="sm"
                onClick={handleBatchDelete}
                disabled={selectedIds.size === 0}
                className="flex-1 text-[10px] mono h-auto py-1.5 bg-red-500 hover:bg-red-600 text-white cursor-pointer disabled:opacity-30"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                删除所选 ({selectedIds.size})
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={exitManaging}
                className="text-[10px] mono text-zinc-400 hover:text-zinc-600 h-auto py-1.5 cursor-pointer"
              >
                取消
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsManaging(true)}
              className="w-full text-[10px] mono text-zinc-400 hover:text-zinc-600 h-auto py-1 cursor-pointer"
            >
              <CheckSquare className="w-3 h-3 mr-1" />
              管理历史
            </Button>
          )}
        </div>
      )}

      {/* Status bar */}
      <div className="p-3 bg-zinc-50 border-t border-zinc-200 text-xs mono text-zinc-500 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>gpt-image-2</span>
        </div>
        <span className="text-[10px] bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-600">
          Local Cache
        </span>
      </div>

      {/* Delete confirm dialog */}
      <DeleteConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleSingleDelete}
        prompt={deleteTarget?.prompt ?? ""}
      />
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
