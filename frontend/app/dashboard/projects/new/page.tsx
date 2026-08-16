"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewProjectPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateProject(
    event: FormEvent<HTMLFormElement>
  ) {
    console.log("FIXPIKA: CREATE BUTTON SUBMITTED");
    event.preventDefault();

    const projectName = name.trim();
    const projectDescription = description.trim();

    if (!projectName) {
      setError("Please enter a project name.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Your session has expired. Please sign in again.");
        setLoading(false);
        return;
      }

      const { error: insertError } = await supabase
        .from("projects")
        .insert({
          photographer_id: user.id,
          name: projectName,
          description: projectDescription || null,
        });

      if (insertError) {
        console.error("FIXPIKA PROJECT CREATE ERROR:", insertError);
        setError(
       `${insertError.message} | code: ${insertError.code ?? "unknown"}`
       );;
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      console.error("FIXPIKA PROJECT CREATE ERROR:", err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="pointer-events-none fixed left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/15 blur-[130px]" />
      <div className="pointer-events-none fixed right-[-10%] top-[25%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 transition hover:text-white"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-8">
          <p className="text-sm text-violet-300">NEW PROJECT</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Create a project
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            Start a new photography project and organize your albums and
            client selections.
          </p>
        </div>

        <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <form onSubmit={handleCreateProject} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-200">
                Project name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Sharma Wedding"
                required
                disabled={loading}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08] disabled:opacity-60"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-200">
                Description
              </label>

              <textarea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add optional project notes..."
                disabled={loading}
                className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08] disabled:opacity-60"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href="/dashboard"
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.08]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
