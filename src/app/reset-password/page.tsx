"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3.5 py-3 " +
  "text-base text-ink outline-none transition " +
  "focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 " +
  "dark:border-ink-line dark:bg-ink-surface dark:text-paper";

const primaryClass =
  "inline-flex w-full items-center justify-center rounded-xl " +
  "border border-gold-500/30 bg-gold-metal-soft px-5 py-3 " +
  "text-sm font-semibold text-ink transition hover:brightness-105 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const supabase = createClient();
        const { data, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) {
          throw sessionError;
        }

        if (!active) return;

        if (!data.session) {
          router.replace("/login?error=password_reset_link_expired");
          return;
        }

        setCheckingSession(false);
      } catch {
        if (active) {
          router.replace("/login?error=password_reset_link_invalid");
        }
      }
    }

    void checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      router.replace("/admin/home");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update your password.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <p className="text-sm text-ink/60 dark:text-paper/60">
          Verifying your password reset link…
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-paper-line bg-paper p-6 dark:border-ink-line dark:bg-ink-soft">
        <h1 className="font-display text-3xl font-bold">
          Set a new password
        </h1>

        <p className="mt-3 text-sm leading-6 text-ink/65 dark:text-paper/65">
          Choose a strong password with at least 8 characters.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4"
          noValidate
        >
          <label className="block space-y-2 text-sm font-medium">
            <span>New password</span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            <span>Confirm new password</span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={inputClass}
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className={primaryClass}
            disabled={loading}
          >
            {loading ? "Updating password…" : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}