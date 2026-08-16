import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FinalSelectionToggle from "./components/final-selection-toggle";
import LockFinalSelection from "./components/lock-final-selection";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProjectReviewPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, description, status, client_selection_submitted_at"
    )
    .eq("id", id)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    notFound();
  }

  const { data: selections, error: selectionsError } = await supabase
    .from("photo_selections")
    .select("id, photo_id, selection_type, created_at, updated_at")
    .eq("project_id", project.id)
    .order("updated_at", { ascending: false });

  if (selectionsError) {
    throw new Error(selectionsError.message);
  }

  const photoIds = selections?.map((selection) => selection.photo_id) || [];

  const { data: photos } =
    photoIds.length > 0
      ? await supabase
          .from("photos")
          .select(
            "id, album_id, filename, file_url, thumbnail_url, width, height"
          )
          .in("id", photoIds)
      : { data: [] };

  const { data: finalSelections, error: finalSelectionsError } =
    await supabase
      .from("final_selections")
      .select("id, photo_id, locked_at")
      .eq("project_id", project.id);

  if (finalSelectionsError) {
    throw new Error(finalSelectionsError.message);
  }

  const finalPhotoIds = new Set(
    (finalSelections || []).map((selection) => selection.photo_id)
  );

  const finalLocked =
    (finalSelections || []).some((selection) => selection.locked_at !== null);

  const finalCount = finalSelections?.length || 0;

  const likedCount =
    selections?.filter(
      (selection) => selection.selection_type === "like"
    ).length || 0;

  const dislikedCount =
    selections?.filter(
      (selection) => selection.selection_type === "dislike"
    ).length || 0;

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/dashboard/projects/${project.id}`}
          className="text-sm text-zinc-500 transition hover:text-white"
        >
          ← Back to Project
        </Link>

        <header className="mt-8">
          <p className="text-sm text-cyan-300">CLIENT REVIEW</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {project.name}
          </h1>

          <p className="mt-3 text-sm text-zinc-500">
            Review the selections submitted by the client.
          </p>

          {project.client_selection_submitted_at && (
            <p className="mt-3 text-xs text-emerald-400">
              Submitted{" "}
              {new Date(
                project.client_selection_submitted_at
              ).toLocaleString()}
            </p>
          )}
          {finalCount > 0 && (
            <div className="mt-5">
              <Link
                href={`/dashboard/projects/${project.id}/final`}
                className="inline-flex rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-400/15"
              >
                View Final Delivery
              </Link>
            </div>
          )}
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-violet-500/20 bg-violet-500/10 p-6">
            <p className="text-3xl font-bold text-violet-300">
              {likedCount}
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Client liked
            </p>
          </div>

          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-6">
            <p className="text-3xl font-bold text-red-300">
              {dislikedCount}
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Client disliked
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
            <p className="text-3xl font-bold">
              {selections?.length || 0}
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              Total reviewed
            </p>
          </div>
        </section>

        {project.client_selection_submitted_at &&
          selections &&
          selections.length > 0 && (
            <LockFinalSelection
              projectId={project.id}
              count={finalCount}
              alreadyLocked={finalLocked}
            />
          )}

        {!project.client_selection_submitted_at ? (
          <div className="mt-8 rounded-3xl border border-amber-500/20 bg-amber-500/10 p-6">
            <p className="font-semibold text-amber-300">
              Client has not submitted yet.
            </p>
            <p className="mt-2 text-sm text-zinc-400">
              You can review the selections after the client submits
              the gallery.
            </p>
          </div>
        ) : selections && selections.length > 0 ? (
          <section className="mt-10">
            <div>
              <p className="text-sm text-violet-300">
                SUBMITTED PHOTOS
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                Client selections
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {selections.map((selection) => {
                const photo = photos?.find(
                  (item) => item.id === selection.photo_id
                );

                if (!photo) return null;

                const liked = selection.selection_type === "like";

                return (
                  <div
                    key={selection.id}
                    className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
                  >
                    <a
                      href={photo.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block aspect-square bg-white/[0.03]"
                      aria-label={`Open ${photo.filename || "photo"}`}
                    >
                      <img
                        src={
                          photo.thumbnail_url || photo.file_url
                        }
                        alt={photo.filename || "Photo"}
                        className="h-full w-full object-cover transition duration-200 hover:scale-[1.02]"
                      />

                      <span
                        className={`absolute right-2 top-2 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur ${
                          liked
                            ? "bg-violet-500/90 text-white"
                            : "bg-red-500/90 text-white"
                        }`}
                      >
                        {liked ? "LIKED" : "DISLIKED"}
                      </span>
                    </a>

                    <div className="p-3">
                      <p className="truncate text-xs text-zinc-400">
                        {photo.filename || "Photo"}
                      </p>

                      {liked && (
                        <FinalSelectionToggle
                          projectId={project.id}
                          photoId={photo.id}
                          initiallySelected={finalPhotoIds.has(photo.id)}
                          locked={finalLocked}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center">
            No photo selections found.
          </div>
        )}
      </div>
    </main>
  );
}
