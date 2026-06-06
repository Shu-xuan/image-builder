"use client";

import { useState, useCallback } from "react";
import { v4 } from "./v4";
import {
  GenerationMode,
  GenerationParams,
  GenerationResult,
  DEFAULT_PARAMS,
} from "@/lib/types";
import { useSettings } from "@/hooks/use-settings";
import { useHistory } from "@/hooks/use-history";
import { HistorySidebar } from "@/components/history-sidebar";
import { TabSwitcher } from "@/components/tab-switcher";
import { PromptInput } from "@/components/prompt-input";
import { ImageUpload } from "@/components/image-upload";
import { ParameterControls } from "@/components/parameter-controls";
import { GenerateButton } from "@/components/generate-button";
import { ResultDisplay } from "@/components/result-display";
import { SettingsModal } from "@/components/settings-modal";
import { ExportDialog } from "@/components/export-dialog";
import { ImportDialog } from "@/components/import-dialog";

export default function HomePage() {
  const { settings, isLoaded } = useSettings();
  const { entries, add, remove } = useHistory();

  const [mode, setMode] = useState<GenerationMode>("text-to-image");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [refBase64, setRefBase64] = useState<string | null>(null);
  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const hasApiKey = settings.apiKey.trim().length > 0;
  const hasPrompt = prompt.trim().length > 0;

  const handleGenerate = useCallback(async () => {
    if (status === "loading") return;

    if (!hasApiKey) {
      setSettingsOpen(true);
      return;
    }

    if (!hasPrompt) return;

    setStatus("loading");
    setErrorMsg(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${settings.apiKey}`,
          "X-Base-URL": settings.baseUrl,
        },
        body: JSON.stringify({
          prompt,
          model: params.model,
          size: params.size,
          quality: params.quality,
          n: params.n,
          output_format: params.output_format,
          output_compression: params.output_compression,
          background: params.background,
          moderation: params.moderation,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setStatus("error");
        setErrorMsg(data.error || "生成失败");
        return;
      }

      const entry: GenerationResult = {
        id: v4(),
        prompt,
        images: data.images,
        model: data.model,
        mode,
        params,
        createdAt: Date.now(),
      };

      setResult(entry);
      setStatus("success");
      add(entry);
    } catch {
      setStatus("error");
      setErrorMsg("网络请求失败，请检查 Base URL 或网络连接");
    }
  }, [status, hasApiKey, hasPrompt, settings, prompt, params, mode, add]);

  function handleSelectHistory(entry: GenerationResult) {
    setPrompt(entry.prompt);
    setMode(entry.mode);
    setParams(entry.params);
    setResult(entry);
    setStatus("success");
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <HistorySidebar
        entries={entries}
        onSelect={handleSelectHistory}
        onDelete={remove}
        onBatchDelete={(ids) => ids.forEach(remove)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onOpenImport={() => setImportOpen(true)}
      />

      <main className="flex-1 flex overflow-hidden">
        {/* Center */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 pt-6 pb-0 shrink-0">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <div>
                <h2 className="text-lg font-bold tracking-tight">Image Studio</h2>
                <p className="text-xs text-zinc-500">Powered by OpenAI gpt-image-2</p>
              </div>
              <TabSwitcher mode={mode} onChange={setMode} />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <PromptInput
              value={prompt}
              onChange={setPrompt}
              disabled={status === "loading"}
            />

            {mode === "image-to-image" && (
              <ImageUpload
                disabled={status === "loading"}
                onFile={setFile}
                historyImages={entries
                  .filter((e) => e.images[0]?.b64_json)
                  .map((e) => ({
                    id: e.id,
                    prompt: e.prompt,
                    imageBase64: e.images[0].b64_json,
                  }))}
                onSelectHistory={(b64) => {
                  setRefBase64(b64);
                  setFile(null);
                }}
              />
            )}

            <GenerateButton
              onClick={handleGenerate}
              isLoading={status === "loading"}
              disabled={!hasPrompt}
            />

            <ResultDisplay status={status} result={result} error={errorMsg} />
          </div>
        </div>

        {/* Right */}
        <ParameterControls
          params={params}
          onChange={(patch) => setParams((p) => ({ ...p, ...patch }))}
          disabled={status === "loading"}
        />
      </main>

      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} entries={entries} />
      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={(imported) => imported.forEach(add)}
      />
    </div>
  );
}
