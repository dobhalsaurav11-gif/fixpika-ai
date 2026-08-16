"use client";

import { useState } from "react";
import { activateClientSession } from "../actions/activation";

type Props = {
  token: string;
};

export default function ClientActivation({ token }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function activate() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await activateClientSession(token);
      window.location.reload();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to activate client session."
      );
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-violet-400/20 bg-violet-500/10 p-6">
      <p className="text-sm font-semibold text-violet-300">
        CLIENT ACCESS
      </p>

      <h2 className="mt-2 text-2xl font-bold">
        Start your selection
      </h2>

      <p className="mt-2 text-sm leading-6 text-zinc-400">
        The first person to start the selection becomes the Primary Selector.
        Other family members can still view the gallery.
      </p>

      <button
        type="button"
        onClick={activate}
        disabled={loading}
        className="mt-5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Activating..." : "Start selection"}
      </button>

      {error && (
        <p className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
