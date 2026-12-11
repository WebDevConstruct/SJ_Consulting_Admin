"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { AdminAuthShell, AdminAuthInput, AdminAuthButton, AdminAuthMessage } from "@/components/AdminAuthUI";

export function AdminForgotPasswordForm() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${location.origin}/admin/reset-password`,
    });
    setBusy(false);
    setSent(true);
  }

  return (
    <AdminAuthShell
      title="Reset your password"
      subtitle="Enter your admin email and we will send you a reset link."
      footer={
        <Link href="/login" className="font-medium text-gold-400 hover:text-gold-200">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <AdminAuthMessage type="success">
          If that email has an account, a reset link has been sent. The link expires shortly, so use it soon.
        </AdminAuthMessage>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <AdminAuthInput
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <AdminAuthButton busy={busy} busyText="Sending...">
            Send reset link
          </AdminAuthButton>
        </form>
      )}
    </AdminAuthShell>
  );
}