import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{
    id: string;
    albumId: string;
  }>;
};

export default async function AlbumDiagnostic({ params }: Props) {
  const { id, albumId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <pre style={{ padding: 30, whiteSpace: "pre-wrap" }}>
        {JSON.stringify({
          step: "AUTH",
          user: null,
          authError,
        }, null, 2)}
      </pre>
    );
  }

  const {
    data: project,
    error: projectError,
  } = await supabase
    .from("projects")
    .select("id, name, photographer_id")
    .eq("id", id)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    return (
      <pre style={{ padding: 30, whiteSpace: "pre-wrap" }}>
        {JSON.stringify({
          step: "PROJECT",
          userId: user.id,
          projectId: id,
          project,
          projectError,
        }, null, 2)}
      </pre>
    );
  }

  const {
    data: album,
    error: albumError,
  } = await supabase
    .from("albums")
    .select("id, project_id, name, description")
    .eq("id", albumId)
    .eq("project_id", project.id)
    .single();

  return (
    <pre style={{ padding: 30, whiteSpace: "pre-wrap" }}>
      {JSON.stringify({
        step: "ALBUM",
        userId: user.id,
        projectId: project.id,
        albumId,
        project,
        album,
        albumError,
      }, null, 2)}
    </pre>
  );
}
