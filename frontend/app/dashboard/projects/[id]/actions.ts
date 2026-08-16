"use server";

import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";

export async function generateClientAccess(projectId: string) {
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

  const token = randomUUID().replaceAll("-", "");
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 10);

  const { error } = await supabase
    .from("projects")
    .update({
      client_access_token: token,
      client_access_expires_at: expiresAt.toISOString(),
    })
    .eq("id", projectId)
    .eq("photographer_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  return {
    token,
    expiresAt: expiresAt.toISOString(),
  };
}


export async function extendClientAccess(projectId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, client_access_token, client_access_expires_at")
    .eq("id", projectId)
    .eq("photographer_id", user.id)
    .single();

  if (projectError || !project) {
    throw new Error("Project not found");
  }

  if (!project.client_access_token) {
    throw new Error("Generate a client link first.");
  }

  const currentExpiry = project.client_access_expires_at
    ? new Date(project.client_access_expires_at)
    : new Date();

  const baseDate =
    currentExpiry > new Date() ? currentExpiry : new Date();

  const expiresAt = new Date(baseDate);
  expiresAt.setDate(expiresAt.getDate() + 10);

  const { error } = await supabase
    .from("projects")
    .update({
      client_access_expires_at: expiresAt.toISOString(),
    })
    .eq("id", projectId)
    .eq("photographer_id", user.id);

  if (error) {
    throw new Error(error.message);
  }

  return {
    expiresAt: expiresAt.toISOString(),
  };
}
