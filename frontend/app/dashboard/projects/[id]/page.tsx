import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ShareClientLink from "./components/share-client-link";

type ProjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProjectPage({
  params,
}: ProjectPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: project, error } = await supabase
    .from("projects")
    .select("id, name, description, status, client_access_token, client_access_expires_at, created_at")
    .eq("id", id)
    .eq("photographer_id", user.id)
    .single();

  if (error || !project) {
    notFound();
  }

  const { data: albums, error: albumsError } = await supabase
    .from("albums")
    .select("id, name, description, created_at")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false });

  console.log("FIXPIKA ALBUMS:", albums);
  console.log("FIXPIKA ALBUMS ERROR:", albumsError);

  const { data: finalSelections, error: finalSelectionsError } =
    await supabase
      .from("final_selections")
      .select("id, photo_id, locked_at")
      .eq("project_id", project.id);

  if (finalSelectionsError) {
    throw new Error(finalSelectionsError.message);
  }

  const finalSelectionCount = finalSelections?.length || 0;
  const finalSelectionLocked =
    finalSelections?.some((selection) => selection.locked_at !== null) ||
    false;

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 transition hover:text-white"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-8">
          <p className="text-sm text-violet-300">PROJECT</p>

          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {project.name}
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                {project.description || "No description added."}
              </p>
            </div>

            <span className="w-fit rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs capitalize text-zinc-300">
              {project.status}
            </span>
          </div>
        </div>

        <section className="mt-8">
          <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-emerald-300">
                  FINAL SELECTION
                </p>

                <p className="mt-1 text-2xl font-bold">
                  {finalSelectionCount} photo
                  {finalSelectionCount === 1 ? "" : "s"} selected
                </p>

                <p className="mt-1 text-sm text-zinc-400">
                  {finalSelectionLocked
                    ? "Final selection is locked."
                    : "Final selection is still being prepared."}
                </p>
              </div>

              <Link
                href={`/dashboard/projects/${project.id}/review`}
                className="w-fit rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
              >
                {finalSelectionLocked ? "View final selection" : "Continue selection"}
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-violet-300">PROJECT CONTENT</p>

              <h2 className="mt-1 text-2xl font-bold">
                Albums
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/dashboard/projects/${project.id}/review`}
                className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-3 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/15"
              >
                Review client selection
              </Link>

              <Link
                href={`/dashboard/projects/${project.id}/albums/new`}
                className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-[1.02]"
              >
                + Create album
              </Link>
            </div>
          </div>

          {albums && albums.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {albums.map((album) => (
                <Link
                  key={album.id}
                  href={`/dashboard/projects/${project.id}/albums/${album.id}`}
                  className="glass block rounded-3xl p-6 transition hover:bg-white/[0.06]"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-violet-300">
                    Album
                  </p>

                  <h3 className="mt-2 text-xl font-semibold">
                    {album.name}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {album.description || "No description added."}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="glass mt-5 rounded-3xl p-8 text-center sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl">
                +
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                No albums yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
                Create an album to start organizing photos for this project.
              </p>

              <Link
                href={`/dashboard/projects/${project.id}/albums/new`}
                className="mt-6 inline-flex rounded-2xl bg-white/[0.08] px-5 py-3 text-sm font-semibold transition hover:bg-white/[0.12]"
              >
                Create first album
              </Link>
            </div>
          )}
        </section>

        <ShareClientLink
          projectId={project.id}
          existingToken={project.client_access_token}
          existingExpiresAt={project.client_access_expires_at}
        />
      </div>
    </main>
  );
}

