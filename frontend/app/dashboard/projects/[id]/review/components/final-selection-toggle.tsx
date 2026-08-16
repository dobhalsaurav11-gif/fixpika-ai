"use client";

import { useState } from "react";
import { toggleFinalSelection } from "../actions/final-selection";

type Props = {
  projectId: string;
  photoId: string;
  initiallySelected: boolean;
  locked: boolean;
};

export default function FinalSelectionToggle({
  projectId,
  photoId,
  initiallySelected,
  locked,
}: Props) {
  const [selected, setSelected] = useState(initiallySelected);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (loading || locked) return;

    setLoading(true);

    try {
      await toggleFinalSelection(
        projectId,
        photoId,
        !selected
      );

      setSelected((current) => !current);
    } catch (error) {
      window.alert(
        error instanceof Error
          ? error.message
          : "Failed to update final selection."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading || locked}
      className={`mt-3 w-full rounded-xl px-3 py-2 text-xs font-semibold transition ${
        selected
          ? "bg-emerald-500/20 text-emerald-300"
          : "bg-white/[0.08] text-zinc-300 hover:bg-white/[0.12]"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {loading
        ? "Saving..."
        : selected
          ? "✓ Final selected"
          : "Add to final"}
    </button>
  );
}
