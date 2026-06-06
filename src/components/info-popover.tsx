"use client";

import { useState, useRef, useEffect } from "react";
import { HelpCircle } from "lucide-react";

interface Props {
  content: string;
}

export function InfoPopover({ content }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center cursor-pointer"
      >
        <HelpCircle className="w-3 h-3 text-zinc-400 hover:text-zinc-600 transition-colors" />
      </button>
      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-50 max-w-52 w-max p-2.5 bg-white border border-zinc-200 rounded-lg shadow-lg text-[11px] text-zinc-600 leading-relaxed whitespace-pre-line break-words">
          {content}
        </div>
      )}
    </div>
  );
}
