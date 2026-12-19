"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { validatePassword } from "@/lib/admin/validatePassword";
import {
  AdminAuthShell,
  AdminAuthInput,
  AdminPasswordInput,
  AdminAuthButton,
  AdminAuthMessage,
} from "@/components/AdminAuthUI";

export function AdminSignUpForm() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
 const redirectValue = `${location.origin}/login`
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const pwError = validatePassword(pw);
    if (pwError) return setError(pwError);
    if (pw !== confirm) return setError("Passwords do not match.");

    setBusy(true);
    const redirectValue = `${location.origin}/login`
    const { data, error: signUpError } = await supabase.auth.signUp({
      
      email: email.trim().toLowerCase(),
      password: pw,

      options: { emailRedirectTo: redirectValue},
    });
   
if(data?.user){
  alert("Sign in successful.")
}
    setBusy(false);

    if (signUpError) {
      return setError("Could not create the account. Try again, or reset your password if you already have one.");
    }
    setDone(true);
  }
   console.log(redirectValue);

  return (
    <AdminAuthShell
      title={done ? "Check your email" : "Create your admin account"}
      subtitle={
        done
          ? "We sent you a verification link."
          : "Use the email your owner added. Choose a password only you know."
      }
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-gold-400 hover:text-gold-200">
            Sign in
          </Link>
        </>
      }
    >
      {done ? (
        <AdminAuthMessage type="success">
          Click the link in the email to verify your address, then return to the sign-in page. Admin access
          is granted only if your email was added by the owner.
        </AdminAuthMessage>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <AdminAuthInput
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email your owner added"
            autoComplete="email"
          />

          <div>
            <AdminPasswordInput
              label="Create password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="At least 12 characters"
              autoComplete="new-password"
            />
            <p className="mt-2 text-xs text-ivory/50">
              Use 12+ characters with upper case, lower case and a number.
            </p>
          </div>

          <AdminPasswordInput
            label="Confirm password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat your password"
            autoComplete="new-password"
          />

          {error && <AdminAuthMessage type="error">{error}</AdminAuthMessage>}

          <AdminAuthButton busy={busy} busyText="Creating account...">
            Create account
          </AdminAuthButton>
        </form>
      )}
    </AdminAuthShell>
  );
}