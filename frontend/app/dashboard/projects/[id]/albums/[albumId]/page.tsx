import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{
    id: string;
    albumId: string;
  }>;
};

export default async function AlbumPage({ params }: Props) {
  const { id, albumId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) notFound();

  const { data: project } = await supabase
    .from("projects")
    .select("id, name")
    .eq("id", id)
    .eq("photographer_id", user.id)
    .single();

  if (!project) notFound();

  const { data: album } = await supabase
    .from("albums")
    .select("id, project_id, name, description, created_at")
    .eq("id", albumId)
    .eq("project_id", project.id)
    .single();

  if (!album) notFound();

  const { data: photos } = await supabase
    .from("photos")
    .select(
      "id, filename, file_url, thumbnail_url, mime_type, file_size, width, height, sort_order, created_at"
    )
    .eq("album_id", album.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">

        <Link
          href={`/dashboard/projects/${project.id}`}
          className="text-sm text-zinc-500 hover:text-white"
        >
          ← Back to Project
        </Link>

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm text-violet-300">ALBUM</p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {album.name}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
              {album.description || "No description added."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-zinc-400">
              {photos?.length || 0} photos
            </span>

            <Link
              href={`/dashboard/projects/${project.id}/albums/${album.id}/upload`}
              className="rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold shadow-lg shadow-violet-500/20"
            >
              + Upload photos
            </Link>
          </div>
        </div>

        <section className="mt-10">
          <p className="text-sm text-violet-300">ALBUM CONTENT</p>

          <h2 className="mt-1 text-2xl font-bold">Photos</h2>

          {photos && photos.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
                >
                  <a
                    href={photo.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block aspect-square bg-white/[0.03]"
                  >
                    <img
                      src={photo.thumbnail_url || photo.file_url}
                      alt={photo.filename || "Photo"}
                      className="h-full w-full object-cover transition hover:scale-[1.02]"
                    />
                  </a>

                  <div className="p-4">
                    <p className="truncate text-sm font-medium text-zinc-200">
                      {photo.filename || "Untitled photo"}
                    </p>

                    <p className="mt-1 text-xs text-zinc-600">
                      {photo.width && photo.height
                        ? `${photo.width} × ${photo.height}`
                        : "Photo"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl">
                📸
              </div>

              <h3 className="mt-5 text-xl font-semibold">
                No photos yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
                Upload photos to start building this client gallery.
              </p>

              <button
                type="button"
                className="mt-6 rounded-2xl bg-white/[0.08] px-5 py-3 text-sm font-semibold hover:bg-white/[0.12]"
              >
                Upload first photos
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
