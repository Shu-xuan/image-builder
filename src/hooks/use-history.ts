"use client";

import { useState, useEffect, useCallback } from "react";
import { GenerationResult } from "@/lib/types";
import { getHistory, addHistory, deleteHistory, clearHistory } from "@/lib/history";

export function useHistory() {
  const [entries, setEntries] = useState<GenerationResult[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setEntries(getHistory());
    setIsLoaded(true);
  }, []);

  const add = useCallback((entry: GenerationResult) => {
    const updated = addHistory(entry);
    setEntries(updated);
  }, []);

  const remove = useCallback((id: string) => {
    const updated = deleteHistory(id);
    setEntries(updated);
  }, []);

  const clear = useCallback(() => {
    clearHistory();
    setEntries([]);
  }, []);

  return { entries, isLoaded, add, remove, clear };
}
