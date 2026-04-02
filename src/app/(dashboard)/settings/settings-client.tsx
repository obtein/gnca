"use client";

import { useState, useTransition } from "react";
import type { Setting } from "@/lib/types";
import { updateSettings } from "@/lib/actions/settings";
import { Save } from "lucide-react";

export function SettingsClient({ initialSettings }: { initialSettings: Setting[] }) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(initialSettings.map((s) => [s.key, s.value]))
  );
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function handleChange(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave() {
    const changed = initialSettings
      .filter((s) => values[s.key] !== s.value)
      .map((s) => ({ key: s.key, value: values[s.key] }));

    if (changed.length === 0) {
      setMessage({ type: "error", text: "Degisiklik yok." });
      setTimeout(() => setMessage(null), 2000);
      return;
    }

    startTransition(async () => {
      const result = await updateSettings(changed);
      if (result?.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: `${changed.length} ayar guncellendi.` });
      }
      setTimeout(() => setMessage(null), 3000);
    });
  }

  const booleanKeys = ["auto_publish"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Ayarlar</h1>
          <p className="text-zinc-400 text-sm mt-1">Pipeline yapilandirmasi</p>
        </div>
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
            onClick={handleSave}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            {isPending ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl divide-y divide-zinc-800">
        {initialSettings.map((setting) => (
          <div key={setting.key} className="p-5 flex items-center gap-6">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white font-mono">{setting.key}</p>
              {setting.description && (
                <p className="text-xs text-zinc-500 mt-0.5">{setting.description}</p>
              )}
            </div>
            <div className="w-72">
              {booleanKeys.includes(setting.key) ? (
                <button
                  onClick={() =>
                    handleChange(setting.key, values[setting.key] === "true" ? "false" : "true")
                  }
                  className={`relative w-10 h-5 rounded-full transition-colors ${
                    values[setting.key] === "true" ? "bg-green-600" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                      values[setting.key] === "true" ? "translate-x-5" : ""
                    }`}
                  />
                </button>
              ) : (
                <input
                  value={values[setting.key] || ""}
                  onChange={(e) => handleChange(setting.key, e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
