"use client";

import { triggerPipeline } from "@/lib/actions/pipeline";
import { Play } from "lucide-react";
import { useState } from "react";

export function TriggerButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleTrigger() {
    setLoading(true);
    setMessage(null);
    const result = await triggerPipeline();
    if (result.success) {
      setMessage({ type: "success", text: "Pipeline tetiklendi!" });
    } else {
      setMessage({ type: "error", text: result.error || "Hata olustu" });
    }
    setLoading(false);
    setTimeout(() => setMessage(null), 3000);
  }

  return (
    <div className="flex items-center gap-3">
      {message && (
        <span
          className={`text-sm ${
            message.type === "success" ? "text-green-400" : "text-red-400"
          }`}
        >
          {message.text}
        </span>
      )}
      <button
        onClick={handleTrigger}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
      >
        <Play className="w-4 h-4" />
        {loading ? "Tetikleniyor..." : "Pipeline Calistir"}
      </button>
    </div>
  );
}
