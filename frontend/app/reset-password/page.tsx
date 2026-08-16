"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError(
          "This password reset link is invalid or has expired. Please request a new one."
        );
      }

      setCheckingSession(false);
    }

    checkSession();
  }, [supabase]);

  async function handleUpdatePassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Your password has been updated successfully. Redirecting to login..."
    );

    setPassword("");
    setConfirmPassword("");

    setTimeout(() => {
      router.push("/login");
      router.refresh();
    }, 1500);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-6 py-10">
      <div className="pointer-events-none absolute left-[-10%] top-[10%] h-80 w-80 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] top-[25%] h-96 w-96 rounded-full bg-fuchsia-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-10%] left-[35%] h-72 w-72 rounded-full bg-cyan-400/10 blur-[120px]" />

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
              Securely update your photographer account password.
            </p>
          </div>

          <div className="glass glow-violet rounded-[2rem] p-8 sm:p-10">

            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight">
                Set new password
              </h1>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Choose a new password for your FixPika AI account.
              </p>
            </div>

            {checkingSession ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 text-center text-sm text-zinc-400">
                Verifying reset link...
              </div>
            ) : error && !message ? (
              <>
                <div className="rounded-2xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-300">
                  {error}
                </div>

                <Link
                  href="/forgot-password"
                  className="mt-6 inline-flex w-full justify-center rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 px-4 py-3.5 font-semibold text-white transition hover:scale-[1.015]"
                >
                  Request a new reset link
                </Link>
              </>
            ) : (
              <form
                onSubmit={handleUpdatePassword}
                className="space-y-5"
              >
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-200">
                    New password
                  </label>

                  <input
                    type="password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    placeholder="Create a new password"
                    autoComplete="new-password"
                    required
                    disabled={loading}
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-white outline-none placeholder:text-zinc-600 transition focus:border-violet-400/60 focus:bg-white/[0.08] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-200">
                    Confirm new password
                  </label>

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Repeat your new password"
                    autoComplete="new-password"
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
                  {loading
                    ? "Updating password..."
                    : "Update password"}
                </button>
              </form>
            )}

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
