"use client";

import { GenerationMode } from "@/lib/types";

interface Props {
  mode: GenerationMode;
  onChange: (mode: GenerationMode) => void;
}

export function TabSwitcher({ mode, onChange }: Props) {
  return (
    <div className="bg-zinc-100 p-0.5 rounded-lg flex border border-zinc-200">
      <button
        onClick={() => onChange("text-to-image")}
        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
          mode === "text-to-image"
            ? "bg-white text-zinc-900 shadow-sm"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        文生图 (Text to Image)
      </button>
      <button
        onClick={() => onChange("image-to-image")}
        className={`px-4 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
          mode === "image-to-image"
            ? "bg-white text-zinc-900 shadow-sm"
            : "text-zinc-500 hover:text-zinc-900"
        }`}
      >
        图生图 (Image to Image)
      </button>
    </div>
  );
}
