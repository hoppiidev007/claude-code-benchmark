import { useState, useEffect } from "react";

interface AutoSaveOptions {
  data: Record<string, unknown>;
  endpoint: string;
  intervalMs?: number;
}

export function useAutoSave({ data, endpoint, intervalMs = 30000 }: AutoSaveOptions) {
  const [saveCount, setSaveCount] = useState(0);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const interval = setInterval(async () => {
      setIsSaving(true);
      try {
        await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        setSaveCount(saveCount + 1);
        setLastSaved(new Date());
      } catch (error) {
        console.error("Auto-save failed:", error);
      } finally {
        setIsSaving(false);
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [endpoint, intervalMs]);

  return { saveCount, lastSaved, isSaving };
}
