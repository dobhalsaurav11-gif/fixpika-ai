import { createClient } from "@/lib/supabase/server";

export default async function DebugProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  let profile = null;
  let profileError = null;

  if (user) {
    const result = await supabase
      .from("photographer_profiles")
      .select(
        "id, full_name, email, plan_name, plan_status, trial_ends_at"
      )
      .eq("id", user.id)
      .single();

    profile = result.data;
    profileError = result.error;
  }

  return (
    <main className="min-h-screen p-8 text-white">
      <h1 className="text-2xl font-bold">FixPika Debug</h1>

      <pre className="mt-6 whitespace-pre-wrap rounded-2xl bg-zinc-900 p-5 text-sm">
        {JSON.stringify(
          {
            user: user
              ? {
                  id: user.id,
                  email: user.email,
                }
              : null,
            userError,
            profile,
            profileError,
          },
          null,
          2
        )}
      </pre>
    </main>
  );
}
