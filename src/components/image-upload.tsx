"use client";

import { useState, useRef } from "react";
import { UploadCloud, X } from "lucide-react";

interface Props {
  disabled?: boolean;
  onFile: (file: File | null) => void;
}

export function ImageUpload({ disabled, onFile }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      alert("文件大小不能超过 20MB");
      return;
    }
    onFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleRemove(e: React.MouseEvent) {
    e.stopPropagation();
    onFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mono">
        Reference Image / 参考图片
      </label>
      <div className="border-2 border-dashed border-zinc-200 hover:border-zinc-400 bg-white rounded-xl p-6 transition-all text-center group cursor-pointer relative">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          disabled={disabled}
          onChange={(e) => handleFile(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        {!preview ? (
          <div className="space-y-2 pointer-events-none">
            <div className="w-10 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center justify-center mx-auto group-hover:scale-105 transition-transform">
              <UploadCloud className="w-5 h-5 text-zinc-500" />
            </div>
            <div className="text-xs font-medium text-zinc-700">
              点击或将图片拖拽至此处上传
            </div>
            <div className="text-[11px] text-zinc-400 mono">
              支持 PNG, JPEG, WEBP (Max 20MB)
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center relative pointer-events-none">
            <img
              src={preview}
              className="max-h-48 rounded-lg object-contain shadow-sm border border-zinc-200"
              alt="预览"
            />
            <button
              onClick={handleRemove}
              className="absolute top-1 right-1 p-1 bg-black/80 text-white rounded-full hover:bg-black pointer-events-auto cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
