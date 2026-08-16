"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    );

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMessage(
      "If an account exists for this email, a password reset link has been sent. Please check your inbox."
    );

    setLoading(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-10">
      <div className="pointer-events-none absolute left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] top-[25%] h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[140px]" />

      <div className="relative z-10 flex min-h-[90vh] items-center justify-center">
        <div className="w-full max-w-md">

          <div className="mb-8 text-center">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight"
            >
              FixPika<span className="text-violet-400"> AI</span>
            </Link>

            <p className="mt-3 text-sm text-zinc-500">
              Recover access to your photographer account.
            </p>
          </div>

          <div className="glass glow-violet rounded-[2rem] p-8 sm:p-10">

            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight">
                Reset your password
              </h1>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Enter your account email and we&apos;ll send you a secure
                password reset link.
              </p>
            </div>

            <form onSubmit={handleReset} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-200">
                  Email address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  disabled={loading}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08] disabled:opacity-60"
                />
              </div>

              {error && (
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {message && (
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="glow-button w-full rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 px-4 py-3.5 font-semibold text-white transition hover:scale-[1.015] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send reset link"}
              </button>

            </form>

            <p className="mt-8 text-center text-sm text-zinc-500">
              Remember your password?{" "}
              <Link
                href="/login"
                className="font-semibold text-violet-300 hover:text-violet-200"
              >
                Sign in
              </Link>
            </p>

          </div>

        </div>
      </div>
    </main>
  );
}

