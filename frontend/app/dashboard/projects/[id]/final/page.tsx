import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function FinalDeliveryPage({ params }: Props) {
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
    .select("id, name, description")
    .eq("id", id)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    notFound();
  }

  const { data: finalSelections, error: finalError } =
    await supabase
      .from("final_selections")
      .select("id, photo_id, locked_at")
      .eq("project_id", project.id)
      .order("created_at", { ascending: true });

  if (finalError) {
    throw new Error(finalError.message);
  }

  const photoIds =
    finalSelections?.map((selection) => selection.photo_id) || [];

  const { data: photos } =
    photoIds.length > 0
      ? await supabase
          .from("photos")
          .select(
            "id, filename, file_url, thumbnail_url, width, height"
          )
          .in("id", photoIds)
      : { data: [] };

  const locked =
    finalSelections?.length > 0 &&
    finalSelections.some((selection) => selection.locked_at !== null);

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/dashboard/projects/${project.id}/review`}
          className="text-sm text-zinc-500 transition hover:text-white"
        >
          ← Back to Review
        </Link>

        <header className="mt-8">
          <p className="text-sm text-emerald-300">
            FINAL DELIVERY
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {project.name}
          </h1>

          <p className="mt-3 text-sm text-zinc-500">
            {finalSelections?.length || 0} final photos selected.
          </p>

          {locked && (
            <p className="mt-3 text-xs text-emerald-400">
              Final selection is locked.
            </p>
          )}
        </header>

        {photos && photos.length > 0 ? (
          <section className="mt-10">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => (
                <a
                  key={photo.id}
                  href={photo.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
                >
                  <div className="aspect-square overflow-hidden bg-white/[0.03]">
                    <img
                      src={photo.thumbnail_url || photo.file_url}
                      alt={photo.filename || "Final photo"}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-3">
                    <p className="truncate text-xs text-zinc-400">
                      {photo.filename || "Final photo"}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ) : (
          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <h2 className="text-xl font-semibold">
              No final photos yet
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Select photos from the client review page first.
            </p>

            <Link
              href={`/dashboard/projects/${project.id}/review`}
              className="mt-6 inline-flex rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold"
            >
              Back to Review
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
