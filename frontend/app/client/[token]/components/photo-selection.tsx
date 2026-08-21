"use client";

import { useState } from "react";
import { saveClientSelection } from "../actions/selection";

type Props = {
  token: string;
  photoId: string;
  canSelect?: boolean;
  locked?: boolean;
};

export default function PhotoSelection({
  token,
  photoId,
  canSelect = true,
  locked = false,
}: Props) {
  const [selection, setSelection] = useState<
    "like" | "dislike" | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!canSelect) {
    return (
      <p className="mt-3 text-center text-xs text-zinc-600">
        View only
      </p>
    );
  }

  if (locked) {
    return (
      <div className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-center">
        <p className="text-xs font-semibold text-emerald-300">
          Selection locked
        </p>
      </div>
    );
  }

  async function select(type: "like" | "dislike") {
    if (saving || locked) return;

    setSaving(true);
    setError("");

    try {
      await saveClientSelection(token, photoId, type);
      setSelection(type);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to save selection."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => select("like")}
          disabled={saving}
          className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${
            selection === "like"
              ? "bg-violet-500 text-white"
              : "bg-white/[0.08] text-zinc-300 hover:bg-white/[0.12]"
          } disabled:opacity-50`}
        >
          ♥ Like
        </button>

        <button
          type="button"
          onClick={() => select("dislike")}
          disabled={saving}
          className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${
            selection === "dislike"
              ? "bg-red-500/80 text-white"
              : "bg-white/[0.08] text-zinc-300 hover:bg-white/[0.12]"
          } disabled:opacity-50`}
        >
          ✕ Dislike
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
