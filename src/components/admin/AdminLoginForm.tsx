"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  AdminAuthShell,
  AdminAuthInput,
  AdminPasswordInput,
  AdminAuthButton,
  AdminAuthMessage,
} from "@/components/AdminAuthUI";
import { type Route } from "next";

export function AdminLoginForm() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") setInfo("Password updated. Please sign in with your new password.");
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: pw,
    });

    if (signInError) {
      setBusy(false);
      return setError("Invalid email or password.");
    }

    const { data: role } = await supabase.rpc("admin_claim_access");
    if (!role) {
      await supabase.auth.signOut();
      setBusy(false);
      return setError("This account does not have admin access.");
    }

  const response =  await fetch("/api/admin/login-check", { method: "POST", credentials: "same-origin" });
  if(response.ok){
    router.replace("/admin/home");
  }
    //router.refresh();
  }

  return (
    <AdminAuthShell
      title="Welcome back"
      subtitle="Sign in with your own admin account."
      footer={
        <>
          Added by your owner? {" "}
          <Link href={`/signup` as Route} className="font-medium text-gold-400 hover:text-gold-200">
            Create your admin account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate={false}>
        <AdminAuthInput
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <div>
          <AdminPasswordInput
            label="Password"
            required
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Your password"
            autoComplete="current-password"
          />
          <div className="mt-2 text-right">
            <Link href={"/forgot-password" as Route} className="text-xs font-medium text-gold-400 hover:text-gold-200">
              Forgot password?
            </Link>
          </div>
        </div>

        {error && <AdminAuthMessage type="error">{error}</AdminAuthMessage>}
        {info && <AdminAuthMessage type="success">{info}</AdminAuthMessage>}

        <AdminAuthButton busy={busy} busyText="Signing in...">
          Sign in
        </AdminAuthButton>
      </form>
    </AdminAuthShell>
  );
}