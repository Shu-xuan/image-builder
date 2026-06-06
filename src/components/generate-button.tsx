"use client";

import { Sparkles } from "lucide-react";

interface Props {
  onClick: () => void;
  isLoading: boolean;
  disabled: boolean;
}

export function GenerateButton({ onClick, isLoading, disabled }: Props) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={`w-full bg-black hover:bg-zinc-800 text-white font-medium text-sm py-3 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group cursor-pointer h-auto ${
        disabled || isLoading ? "opacity-50 cursor-not-allowed hover:bg-black" : ""
      }`}
    >
      {isLoading ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>gpt-image-2 Thinking...</span>
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4 group-hover:animate-pulse" />
          <span>Generate Masterpiece</span>
          <span className="text-xs opacity-40 mono border border-white/20 px-1.5 py-0.5 rounded">
            Ctrl + Enter
          </span>
        </>
      )}
    </button>
  );
}
