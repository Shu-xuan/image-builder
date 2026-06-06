"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Copy, TriangleAlert } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  prompt: string;
}

const CONFIRM_TEXT = "确认删除";

export function DeleteConfirmDialog({ open, onOpenChange, onConfirm, prompt }: Props) {
  const [inputValue, setInputValue] = useState("");
  const isMatch = inputValue === CONFIRM_TEXT;

  function handleCopy() {
    navigator.clipboard.writeText(CONFIRM_TEXT).catch(() => {});
  }

  function handleOpenChange(open: boolean) {
    if (!open) setInputValue("");
    onOpenChange(open);
  }

  function handleConfirm() {
    if (!isMatch) return;
    onConfirm();
    setInputValue("");
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[420px] rounded-xl border-zinc-200 p-5 gap-4">
        <DialogHeader className="border-b border-zinc-100 pb-3">
          <div className="flex items-center gap-2">
            <TriangleAlert className="w-4 h-4 text-red-500" />
            <DialogTitle className="text-sm font-bold text-zinc-900">
              删除历史记录
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-xs text-zinc-500 leading-relaxed">
            此操作不可撤销。请输入
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 mx-1 px-1.5 py-0.5 bg-zinc-100 border border-zinc-200 rounded text-zinc-700 font-medium mono cursor-pointer hover:bg-zinc-200 transition-colors"
            >
              {CONFIRM_TEXT}
              <Copy className="w-3 h-3 text-zinc-400" />
            </button>
            以确认：
          </p>

          <p className="p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-500 line-clamp-2 leading-relaxed mono">
            {prompt}
          </p>

          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`输入「${CONFIRM_TEXT}」确认`}
            className="text-sm border-zinc-200 rounded-lg focus-visible:border-black focus-visible:ring-0"
            onKeyDown={(e) => {
              if (e.key === "Enter" && isMatch) handleConfirm();
            }}
            autoFocus
          />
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
            onClick={handleConfirm}
            disabled={!isMatch}
            className="text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg h-auto py-1.5 px-3 cursor-pointer disabled:opacity-40"
          >
            确认删除
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
