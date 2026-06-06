import { GenerationResult } from "./types";

const HISTORY_KEY = "image-builder-history";
const MAX_ENTRIES = 50;

export function getHistory(): GenerationResult[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(HISTORY_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function addHistory(entry: GenerationResult): GenerationResult[] {
  const history = getHistory();
  const updated = [entry, ...history].slice(0, MAX_ENTRIES);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteHistory(id: string): GenerationResult[] {
  const history = getHistory().filter((e) => e.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return history;
}

export function clearHistory(): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
}
