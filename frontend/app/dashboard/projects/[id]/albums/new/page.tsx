"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CreateAlbumPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const supabase = createClient();

  const projectId = params.id;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreateAlbum(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const albumName = name.trim();
    const albumDescription = description.trim();

    if (!albumName) {
      setError("Please enter an album name.");
      return;
    }

    if (!projectId) {
      setError("Project ID is missing.");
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

      const { data: project, error: projectError } =
        await supabase
          .from("projects")
          .select("id")
          .eq("id", projectId)
          .eq("photographer_id", user.id)
          .single();

      if (projectError || !project) {
        console.error(
          "FIXPIKA PROJECT CHECK ERROR:",
          projectError
        );
        setError("Project not found or access denied.");
        setLoading(false);
        return;
      }

      const { error: insertError } = await supabase
        .from("albums")
        .insert({
          project_id: projectId,
          name: albumName,
          description: albumDescription || null,
        });

      if (insertError) {
        console.error(
          "FIXPIKA ALBUM CREATE ERROR:",
          insertError
        );
        setError(insertError.message);
        setLoading(false);
        return;
      }

      router.push(`/dashboard/projects/${projectId}`);
      router.refresh();
    } catch (err) {
      console.error(
        "FIXPIKA ALBUM CREATE ERROR:",
        err
      );

      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="pointer-events-none fixed left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/15 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-2xl">
        <Link
          href={`/dashboard/projects/${projectId}`}
          className="text-sm text-zinc-500 transition hover:text-white"
        >
          ← Back to Project
        </Link>

        <div className="mt-8">
          <p className="text-sm text-violet-300">
            NEW ALBUM
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Create an album
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            Create an album inside this project to organize your photos.
          </p>
        </div>

        <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <form
            onSubmit={handleCreateAlbum}
            className="space-y-6"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-200">
                Album name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Wedding Highlights"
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
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Add optional album notes..."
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
                href={`/dashboard/projects/${projectId}`}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.08]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating..." : "Create Album"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
