"use server";

import { createClient } from "@/lib/supabase/server";

export async function saveClientSelection(
  token: string,
  photoId: string,
  selectionType: "like" | "dislike"
) {
  const supabase = await createClient();

  if (!token || !photoId) {
    throw new Error("Invalid selection request.");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, client_access_expires_at")
    .eq("client_access_token", token)
    .single();

  if (projectError || !project) {
    throw new Error("Invalid client link.");
  }

  const expiresAt = project.client_access_expires_at
    ? new Date(project.client_access_expires_at)
    : null;

  if (!expiresAt || expiresAt <= new Date()) {
    throw new Error("Client access has expired.");
  }

  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id, album_id, albums!inner(project_id)")
    .eq("id", photoId)
    .single();

  if (photoError || !photo) {
    throw new Error("Photo not found.");
  }

  const album = Array.isArray(photo.albums)
    ? photo.albums[0]
    : photo.albums;

  if (!album || album.project_id !== project.id) {
    throw new Error("Photo does not belong to this project.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("photo_selections")
    .select("id")
    .eq("photo_id", photoId)
    .eq("project_id", project.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existing) {
    const { error } = await supabase
      .from("photo_selections")
      .update({
        selection_type: selectionType,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);

    if (error) {
      throw new Error(error.message);
    }
  } else {
    const { error } = await supabase
      .from("photo_selections")
      .insert({
        photo_id: photoId,
        project_id: project.id,
        selection_type: selectionType,
      });

    if (error) {
      throw new Error(error.message);
    }
  }

  return { success: true };
}
