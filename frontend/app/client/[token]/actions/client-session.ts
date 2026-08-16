"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function getClientSession(
  token: string,
  projectId: string
) {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("fixpika_client_session")?.value;

  if (!sessionToken) {
    return null;
  }

  const supabase = await createClient();

  const { data: session, error } = await supabase
    .from("client_access_sessions")
    .select(
      "id, project_id, session_token, is_primary_selector, activated_at, last_seen_at"
    )
    .eq("session_token", sessionToken)
    .eq("project_id", projectId)
    .single();

  if (error || !session) {
    return null;
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, client_access_expires_at")
    .eq("id", projectId)
    .eq("client_access_token", token)
    .single();

  if (!project) {
    return null;
  }

  const expiresAt = project.client_access_expires_at
    ? new Date(project.client_access_expires_at)
    : null;

  if (!expiresAt || expiresAt <= new Date()) {
    return null;
  }

  await supabase
    .from("client_access_sessions")
    .update({
      last_seen_at: new Date().toISOString(),
    })
    .eq("id", session.id);

  return {
    sessionId: session.id,
    isPrimarySelector: session.is_primary_selector,
  };
}
