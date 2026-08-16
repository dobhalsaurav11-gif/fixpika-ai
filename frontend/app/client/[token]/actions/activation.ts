"use server";

import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export async function activateClientSession(token: string) {
  const supabase = await createClient();

  if (!token) {
    throw new Error("Invalid client link.");
  }

  const { data, error } = await supabase.rpc(
    "activate_client_session",
    {
      p_token: token,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    throw new Error("Failed to activate client session.");
  }

  const sessionToken = data[0].session_token;
  const isPrimarySelector = data[0].is_primary_selector;

  const cookieStore = await cookies();

  cookieStore.set("fixpika_client_session", sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 10,
  });

  return {
    isPrimarySelector,
  };
}
