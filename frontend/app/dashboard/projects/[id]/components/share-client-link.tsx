"use client";

import { useState } from "react";
import { generateClientAccess, extendClientAccess } from "../actions";

type Props = {
  projectId: string;
  existingToken: string | null;
  existingExpiresAt: string | null;
};

export default function ShareClientLink({
  projectId,
  existingToken,
  existingExpiresAt,
}: Props) {
  const [token, setToken] = useState(existingToken);
  const [expiresAt, setExpiresAt] = useState(existingExpiresAt);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function generateLink() {
    setLoading(true);
    setMessage("");

    try {
      const result = await generateClientAccess(projectId);

      setToken(result.token);
      setExpiresAt(result.expiresAt);
      setMessage("Client link generated.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to generate link."
      );
    } finally {
      setLoading(false);
    }
  }

  async function extendAccess() {
    if (!token || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const result = await extendClientAccess(projectId);
      setExpiresAt(result.expiresAt);
      setMessage("Client access extended by 10 days.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Failed to extend client access."
      );
    } finally {
      setLoading(false);
    }
  }

  const clientLink = token
    ? `${window.location.origin}/client/${token}`
    : "";

  async function copyLink() {
    if (!clientLink) return;

    await navigator.clipboard.writeText(clientLink);
    setMessage("Client link copied.");
  }

  return (
    <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
      <p className="text-sm text-cyan-300">CLIENT ACCESS</p>

      <h2 className="mt-2 text-2xl font-bold">
        Share client gallery
      </h2>

      <p className="mt-2 text-sm leading-6 text-zinc-500">
        Generate a client link with 10-day access.
      </p>

      <button
        type="button"
        onClick={generateLink}
        disabled={loading}
        className="mt-5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold disabled:opacity-50"
      >
        {loading
          ? "Generating..."
          : token
            ? "Generate new link"
            : "Generate client link"}
      </button>

      {clientLink && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
          <p className="break-all text-sm text-zinc-300">
            {clientLink}
          </p>

          {expiresAt && (
            <p className="mt-2 text-xs text-zinc-500">
              Expires: {new Date(expiresAt).toLocaleString()}
            </p>
          )}

          <button
            type="button"
            onClick={copyLink}
            className="mt-4 rounded-xl bg-white/[0.08] px-4 py-2 text-sm font-semibold hover:bg-white/[0.12]"
          >
            Copy link
          </button>

          <button
            type="button"
            onClick={extendAccess}
            disabled={loading}
            className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Extending..." : "Extend access +10 days"}
          </button>
        </div>
      )}

      {message && (
        <p className="mt-4 text-sm text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
}
