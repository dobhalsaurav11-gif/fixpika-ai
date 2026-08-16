"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function submitClientSelection(token: string) {
  const supabase = await createClient();

  if (!token) {
    throw new Error("Invalid client link.");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, client_access_expires_at, client_selection_submitted_at")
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

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("fixpika_client_session")?.value;

  if (!sessionToken) {
    throw new Error("Please activate this client session first.");
  }

  const { data: session, error: sessionError } = await supabase
    .from("client_access_sessions")
    .select("id, is_primary_selector")
    .eq("session_token", sessionToken)
    .eq("project_id", project.id)
    .single();

  if (sessionError || !session) {
    throw new Error("Invalid client session.");
  }

  if (!session.is_primary_selector) {
    throw new Error("Only the Primary Selector can submit the selection.");
  }

  if (project.client_selection_submitted_at) {
    throw new Error("Selection has already been submitted.");
  }

  const { count, error: selectionError } = await supabase
    .from("photo_selections")
    .select("id", { count: "exact", head: true })
    .eq("project_id", project.id);

  if (selectionError) {
    throw new Error(selectionError.message);
  }

  if (!count || count < 1) {
    throw new Error("Please review at least one photo before submitting.");
  }

  const submittedAt = new Date().toISOString();

  const { error: updateError } = await supabase
    .from("projects")
    .update({
      client_selection_submitted_at: submittedAt,
    })
    .eq("id", project.id)
    .eq("client_access_token", token);

  if (updateError) {
    throw new Error(updateError.message);
  }

  await supabase
    .from("client_access_sessions")
    .update({
      last_seen_at: submittedAt,
    })
    .eq("id", session.id);

  return {
    success: true,
    submittedAt,
  };
}
