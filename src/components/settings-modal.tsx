"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShieldAlert, X } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: Props) {
  const { settings, updateSettings } = useSettings();
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    if (open) {
      setApiKey(settings.apiKey);
      setBaseUrl(settings.baseUrl);
    }
  }, [open, settings.apiKey, settings.baseUrl]);

  function handleSave() {
    updateSettings({ apiKey, baseUrl });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[460px] rounded-xl border-zinc-200 p-5 gap-4">
        <DialogHeader className="border-b border-zinc-100 pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-zinc-700" />
              <DialogTitle className="text-sm font-bold">
                Credentials & Endpoint Settings
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-500 leading-relaxed">
          密钥与端点资产仅持久化存储于浏览器本地的{" "}
          <span className="mono px-1 py-0.5 bg-zinc-200 text-zinc-700 rounded text-[10px]">
            localStorage
          </span>
          ，绝不上传第三方中间件。
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-700 block">
              Custom Base URL (适配代理/中转端点)
            </label>
            <Input
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="text-xs mono border-zinc-200 rounded-lg focus-visible:border-black focus-visible:ring-0"
              placeholder="https://api.openai.com/v1"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-700 block">
              OpenAI API Key
            </label>
            <Input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="text-xs mono border-zinc-200 rounded-lg focus-visible:border-black focus-visible:ring-0"
              placeholder="sk-..."
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="text-xs border-zinc-200 rounded-lg h-auto py-1.5 px-3"
          >
            取消
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            className="text-xs bg-black text-white hover:bg-zinc-800 rounded-lg h-auto py-1.5 px-3"
          >
            保存本地配置
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
