

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = null;

  if (user) {
    const { data } = await supabase
      .from("photographer_profiles")
      .select(
        "full_name, plan_name, plan_status, max_active_projects, max_photos, max_storage_bytes, used_storage_bytes, trial_ends_at"
      )
      .eq("id", user.id)
      .single();

    profile = data;

    console.log("FIXPIKA PROFILE:", data);
    console.log("FIXPIKA USER:", user?.id);
  }

  let projects: {
    id: string;
    name: string;
    description: string | null;
    status: string;
    created_at: string;
  }[] = [];

  if (user) {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name, description, status, created_at")
      .eq("photographer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("FIXPIKA PROJECT FETCH ERROR:", error);
    }

    projects = data || [];
    console.log("FIXPIKA PROJECTS:", projects);
  }

  const fullName = profile?.full_name || "Photographer";

  let trialDaysRemaining = 0;

  if (profile?.trial_ends_at) {
    const trialEnd = new Date(profile.trial_ends_at).getTime();
    const now = Date.now();

    trialDaysRemaining = Math.max(
      0,
      Math.ceil((trialEnd - now) / (1000 * 60 * 60 * 24))
    );
  }

  const maxStorageGB = profile
    ? Math.round(profile.max_storage_bytes / 1024 / 1024 / 1024)
    : 3;

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/15 blur-[130px]" />
        <div className="absolute right-[-10%] top-[20%] h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[140px]" />
        <div className="absolute bottom-[-10%] left-[35%] h-80 w-80 rounded-full bg-cyan-400/10 blur-[130px]" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-black/20 p-5 backdrop-blur-2xl lg:block">
          <Link href="/" className="block px-3 py-3 text-xl font-bold">
            FixPika<span className="text-violet-400"> AI</span>
          </Link>

          <nav className="mt-10 space-y-2">
            <a
              href="/dashboard"
              className="block rounded-2xl bg-white/10 px-4 py-3 text-sm font-medium text-white"
            >
              Dashboard
            </a>

            <a
              href="#projects"
              className="block rounded-2xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              Projects
            </a>

            <a
              href="#albums"
              className="block rounded-2xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              Albums
            </a>

            <a
              href="#settings"
              className="block rounded-2xl px-4 py-3 text-sm text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              Settings
            </a>
          </nav>

          <div className="absolute bottom-6 left-5 right-5 rounded-2xl border border-violet-400/10 bg-violet-500/[0.06] p-4">
            <p className="text-xs font-medium text-violet-300">
              FREE TRIAL
            </p>

            <p className="mt-2 text-sm text-zinc-300">
              {trialDaysRemaining} days remaining
            </p>

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-5 py-6 sm:px-8 lg:px-10">
          <header className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-500">
                Photographer workspace
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Dashboard
              </h1>
            </div>

            <Link
              href="/dashboard/projects/new"
              className="glow-button rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] sm:px-5"
            >
              + Create project
            </Link>
          </header>

          <div className="mt-10">
            <div className="glass rounded-[2rem] p-6 sm:p-8">
              <p className="text-sm text-violet-300">
                YOUR WORKSPACE
              </p>

              <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                  <h2 className="text-3xl font-bold sm:text-4xl">
                    Good evening, {fullName} 👋
                  </h2>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
                    Manage your shoots, albums and client selections from one
                    beautiful workspace.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4">
                  <p className="text-xs text-zinc-500">
                    WORKFLOW
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    Shoot → Share → Select → Finalize
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              ["Total projects", String(projects.length), "Across your workspace"],
              [
                "Active projects",
                String(projects.filter((project) => project.status === "active").length),
                "Client selection running",
              ],
              ["Photos", "0", "Uploaded previews"],
            ].map(([label, value, detail]) => (
              <div key={label} className="glass rounded-3xl p-6">
                <p className="text-sm text-zinc-500">
                  {label}
                </p>

                <p className="mt-3 text-3xl font-bold">
                  {value}
                </p>

                <p className="mt-2 text-xs text-zinc-600">
                  {detail}
                </p>
              </div>
            ))}
          </div>

          <section id="projects" className="mt-10">
            <div>
              <p className="text-sm text-violet-300">
                YOUR WORK
              </p>

              <h2 className="mt-1 text-2xl font-bold">
                Projects
              </h2>
            </div>

            {projects.length === 0 ? (
              <div className="glass mt-5 rounded-3xl p-8 text-center sm:p-10">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-2xl">
                  +
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  No projects yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">
                  Create your first project to start organizing your client
                  photo selections.
                </p>

                <Link
                  href="/dashboard/projects/new"
                  className="mt-6 inline-flex rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-[1.02]"
                >
                  Create Project
                </Link>
              </div>
            ) : (
              <div className="mt-5 grid gap-4">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/dashboard/projects/${project.id}`}
                    className="glass block rounded-3xl p-6 transition hover:bg-white/[0.06]"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-xl font-semibold">
                          {project.name}
                        </h3>

                        <p className="mt-2 text-sm text-zinc-500">
                          {project.description || "No description added."}
                        </p>
                      </div>

                      <span className="w-fit rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs capitalize text-zinc-300">
                        {project.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section
            id="albums"
            className="mt-10 grid gap-5 pb-10 md:grid-cols-2"
          >
            <div className="glass rounded-3xl p-6">
              <p className="text-sm text-cyan-300">
                QUICK ACTION
              </p>

              <h3 className="mt-3 text-xl font-semibold">
                Ready for your next shoot?
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Create a project and build your first client gallery.
              </p>

              <Link
                href="/dashboard/projects/new"
                className="mt-5 inline-flex rounded-xl bg-white/[0.08] px-4 py-2 text-sm font-medium hover:bg-white/[0.12]"
              >
                Create project
              </Link>
            </div>

            <div className="glass rounded-3xl p-6">
              <p className="text-sm text-violet-300">
                YOUR PLAN
              </p>

              <h3 className="mt-3 text-xl font-semibold capitalize">
                {profile?.plan_name || "Trial"}
              </h3>

              <p className="mt-2 text-sm text-zinc-500">
                {profile?.max_active_projects || 1} active project ·{" "}
                {profile?.max_photos || 300} photos · {maxStorageGB} GB
                storage
              </p>

              <p className="mt-3 text-xs text-zinc-600">
                {profile?.plan_status === "trialing"
                  ? `${trialDaysRemaining} days remaining in your trial`
                  : profile?.plan_status || "trial"}
              </p>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
