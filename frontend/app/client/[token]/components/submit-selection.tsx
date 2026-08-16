"use client";

import { useState } from "react";
import { submitClientSelection } from "../actions/submit";

type Props = {
  token: string;
  alreadySubmitted: boolean;
  canSubmit?: boolean;
};

export default function SubmitSelection({
  token,
  alreadySubmitted,
  canSubmit = true,
}: Props) {
  const [submitted, setSubmitted] = useState(alreadySubmitted);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit() {
    if (loading || submitted) return;

    const confirmed = window.confirm(
      "Submit your photo selection? You can no longer change it after submission."
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      await submitClientSelection(token);
      setSubmitted(true);
      setMessage("Your selection has been submitted successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to submit selection."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!canSubmit) {
    return (
      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <p className="font-semibold text-zinc-300">
          View only
        </p>
        <p className="mt-1 text-sm text-zinc-500">
          Only the Primary Selector can submit the photo selection.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4">
        <p className="font-semibold text-emerald-300">
          ✓ Selection submitted
        </p>

        <p className="mt-1 text-sm text-zinc-400">
          Your photographer can now review your selection.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        className="w-full rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit selection"}
      </button>

      {message && (
        <p className="mt-3 text-center text-sm text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
}
