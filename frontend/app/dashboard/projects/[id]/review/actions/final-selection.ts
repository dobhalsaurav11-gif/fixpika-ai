"use server";

import { createClient } from "@/lib/supabase/server";

export async function toggleFinalSelection(
  projectId: string,
  photoId: string,
  selected: boolean
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    throw new Error("Project not found");
  }

  const { data: locked } = await supabase
    .from("final_selections")
    .select("id")
    .eq("project_id", projectId)
    .not("locked_at", "is", null)
    .limit(1);

  if (locked && locked.length > 0) {
    throw new Error("Final selection is already locked.");
  }

  if (selected) {
    const { data: existing } = await supabase
      .from("final_selections")
      .select("id")
      .eq("project_id", projectId)
      .eq("photo_id", photoId)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase
        .from("final_selections")
        .insert({
          project_id: projectId,
          photo_id: photoId,
        });

      if (error) {
        throw new Error(error.message);
      }
    }
  } else {
    const { error } = await supabase
      .from("final_selections")
      .delete()
      .eq("project_id", projectId)
      .eq("photo_id", photoId);

    if (error) {
      throw new Error(error.message);
    }
  }

  return { success: true };
}

export async function lockFinalSelection(projectId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    throw new Error("Project not found");
  }

  const { data: selections, error: selectionError } = await supabase
    .from("final_selections")
    .select("id")
    .eq("project_id", projectId);

  if (selectionError) {
    throw new Error(selectionError.message);
  }

  if (!selections || selections.length === 0) {
    throw new Error("Select at least one photo before locking.");
  }

  const lockedAt = new Date().toISOString();

  const { error } = await supabase
    .from("final_selections")
    .update({
      locked_at: lockedAt,
    })
    .eq("project_id", projectId)
    .is("locked_at", null);

  if (error) {
    throw new Error(error.message);
  }

  return { success: true };
}
