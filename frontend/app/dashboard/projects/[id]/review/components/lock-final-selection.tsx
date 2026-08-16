"use client";

import { useState } from "react";
import { lockFinalSelection } from "../actions/final-selection";

type Props = {
  projectId: string;
  count: number;
  alreadyLocked: boolean;
};

export default function LockFinalSelection({
  projectId,
  count,
  alreadyLocked,
}: Props) {
  const [locked, setLocked] = useState(alreadyLocked);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLock() {
    if (loading || locked) return;

    const confirmed = window.confirm(
      `Lock ${count} final photo${count === 1 ? "" : "s"}? You will not be able to change the final selection after locking.`
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      await lockFinalSelection(projectId);
      setLocked(true);
      setMessage("Final selection locked successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to lock final selection."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-8 rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-emerald-300">
            FINAL SELECTION
          </p>

          <p className="mt-1 text-2xl font-bold">
            {count} selected
          </p>
        </div>

        <button
          type="button"
          onClick={handleLock}
          disabled={loading || locked || count === 0}
          className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? "Locking..."
            : locked
              ? "✓ Final selection locked"
              : "Lock final selection"}
        </button>
      </div>

      {message && (
        <p className="mt-3 text-sm text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
}
