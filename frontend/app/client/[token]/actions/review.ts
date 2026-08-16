"use server";

import { createClient } from "@/lib/supabase/server";

export async function getClientSelections(token: string) {
  const supabase = await createClient();

  if (!token) {
    throw new Error("Invalid client link.");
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

  const { data, error } = await supabase
    .from("photo_selections")
    .select("photo_id, selection_type, created_at, updated_at")
    .eq("project_id", project.id);

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
