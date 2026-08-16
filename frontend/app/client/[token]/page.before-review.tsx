import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PhotoSelection from "./components/photo-selection";

type Props = {
  params: Promise<{
    token: string;
  }>;
};

export default async function ClientGalleryPage({ params }: Props) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select(
      "id, name, description, client_access_token, client_access_expires_at"
    )
    .eq("client_access_token", token)
    .single();

  if (!project) {
    notFound();
  }

  const expiresAt = project.client_access_expires_at
    ? new Date(project.client_access_expires_at)
    : null;

  if (!expiresAt || expiresAt <= new Date()) {
    return (
      <main className="min-h-screen bg-[#050507] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto max-w-xl pt-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-2xl">
            🔒
          </div>

          <h1 className="mt-6 text-3xl font-bold">
            Access expired
          </h1>

          <p className="mt-3 text-sm leading-6 text-zinc-500">
            This client gallery link has expired. Please contact the
            photographer for a new access link.
          </p>
        </div>
      </main>
    );
  }

  const { data: albums } = await supabase
    .from("albums")
    .select("id, name, description, created_at")
    .eq("project_id", project.id)
    .order("created_at", { ascending: true });

  const albumIds = albums?.map((album) => album.id) || [];

  const { data: photos } =
    albumIds.length > 0
      ? await supabase
          .from("photos")
          .select(
            "id, album_id, filename, file_url, thumbnail_url, mime_type, width, height"
          )
          .in("album_id", albumIds)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true })
      : { data: [] };

  return (
    <main className="min-h-screen bg-[#050507] px-5 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="pt-6">
          <p className="text-sm text-violet-300">CLIENT GALLERY</p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {project.name}
          </h1>

          {project.description && (
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
              {project.description}
            </p>
          )}

          <p className="mt-3 text-xs text-zinc-600">
            Access expires{" "}
            {expiresAt.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </header>

        <section className="mt-10 space-y-10">
          {albums && albums.length > 0 ? (
            albums.map((album) => {
              const albumPhotos =
                photos?.filter((photo) => photo.album_id === album.id) || [];

              return (
                <section key={album.id}>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-violet-300">
                      Album
                    </p>

                    <h2 className="mt-1 text-2xl font-bold">
                      {album.name}
                    </h2>

                    {album.description && (
                      <p className="mt-2 text-sm text-zinc-500">
                        {album.description}
                      </p>
                    )}
                  </div>

                  {albumPhotos.length > 0 ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {albumPhotos.map((photo) => (
                        <div
                          key={photo.id}
                          className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
                        >
                          <a
                            href={photo.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                            aria-label={`Open ${photo.filename || "photo"}`}
                          >
                            <div className="aspect-square bg-white/[0.03]">
                              <img
                                src={photo.thumbnail_url || photo.file_url}
                                alt={photo.filename || "Photo"}
                                className="h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                              />
                            </div>
                          </a>

                          <div className="p-3">
                            <p className="truncate text-xs text-zinc-400">
                              {photo.filename || "Photo"}
                            </p>

                            <PhotoSelection
                              token={token}
                              photoId={photo.id}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 text-sm text-zinc-600">
                      No photos in this album yet.
                    </p>
                  )}
                </section>
              );
            })
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
              <h2 className="text-xl font-semibold">
                Gallery is being prepared
              </h2>

              <p className="mt-2 text-sm text-zinc-500">
                The photographer has not added any albums yet.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
