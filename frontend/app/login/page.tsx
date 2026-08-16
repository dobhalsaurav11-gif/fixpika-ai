"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);
    setError("LOGIN HANDLER STARTED");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    console.log("FIXPIKA LOGIN RESULT:", error);

    if (error) {
      setLoading(false);
      setError(error.message);
      setLoading(false);
      return;
    }

    window.location.href = "/dashboard";
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-10">
      <div className="pointer-events-none absolute left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] top-[25%] h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-10%] left-[35%] h-72 w-72 rounded-full bg-cyan-400/10 blur-[120px]" />

      <div className="relative z-10 flex min-h-[90vh] items-center justify-center">
        <div className="w-full max-w-md">

          <div className="mb-8 text-center">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              FixPika<span className="text-violet-400"> AI</span>
            </Link>

            <p className="mt-3 text-sm text-zinc-500">
              Professional photo proofing, beautifully simplified.
            </p>
          </div>

          <div className="glass glow-violet rounded-[2rem] p-8 sm:p-10">

            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back
              </h1>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Sign in to manage your projects, albums and client selections.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-200">
                  Email address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-zinc-200">
                    Password
                  </label>
                  <Link
                   href="/forgot-password"
                   className="text-xs text-violet-300 transition hover:text-violet-200"
                   > 
                   Forgot password?
                    </Link>
                </div>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08]"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                onClick={() => setError("BUTTON CLICKED")}
                disabled={loading}
                className="glow-button w-full rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 px-4 py-3.5 font-semibold text-white transition hover:scale-[1.015] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>

            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-zinc-600">OR</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <button
              type="button"
              disabled
              className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 font-medium text-zinc-500 backdrop-blur-xl"
            >
              Continue with Google
            </button>

            <p className="mt-8 text-center text-sm text-zinc-500">
              New to FixPika?{" "}
              <Link
                href="/signup"
                className="font-semibold text-violet-300 hover:text-violet-200"
              >
                Create an account
              </Link>
            </p>

          </div>

          <p className="mt-6 text-center text-xs text-zinc-600">
            Built for professional photographers.
          </p>

        </div>
      </div>
    </main>
  );
}
