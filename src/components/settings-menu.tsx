"use client";

import { useState, useRef, useEffect } from "react";
import { Settings, Key, Upload, Download } from "lucide-react";

interface Props {
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onOpenImport: () => void;
}

export function SettingsMenu({ onOpenSettings, onOpenExport, onOpenImport }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="p-1.5 text-zinc-500 hover:text-black hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
        title="设置"
      >
        <Settings className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-zinc-200 rounded-lg shadow-lg z-50 py-1">
          <button
            onClick={() => { setOpen(false); onOpenSettings(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-zinc-400" />
            管理 API
          </button>
          <button
            onClick={() => { setOpen(false); onOpenExport(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            导出历史
          </button>
          <button
            onClick={() => { setOpen(false); onOpenImport(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            导入历史
          </button>
        </div>
      )}
    </div>
  );
}
