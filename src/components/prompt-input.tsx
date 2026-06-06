"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PromptInput({ value, onChange, disabled }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mono">
        Prompt / 提示词指令
      </label>
      <div className="relative bg-white border border-zinc-200 rounded-xl p-3 focus-within:border-black transition-all shadow-sm">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={4}
          className="w-full text-sm bg-transparent border-0 outline-none resize-none placeholder:text-zinc-400 leading-relaxed disabled:opacity-50"
          placeholder="描述你想要生成的画面，支持多语言精准渲染..."
        />
        <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-100 text-xs text-zinc-400 mono">
          <span>Max 32,000 chars</span>
          <span>{value.length} chars</span>
        </div>
      </div>
    </div>
  );
}
