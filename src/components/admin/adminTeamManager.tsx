"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AdminRoleBadge } from "./adminRoleBadge";
import { useAppContext } from "../../../Context";

type Member = {
  id: string;
  email: string;
  role: "owner" | "admin";
  auth_user_id: string | null;
  is_active: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeLike = (s: string) => s.replace(/[\\%_]/g, "\\$&");

export function AdminTeamManager() {
  const supabase = createClient();
const { userAuthInfo } = useAppContext();
const { role} = userAuthInfo
const isOwner = role === "owner"


  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("")
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("admin_access")
      .select("id, email, role, auth_user_id, is_active")
      .eq("is_active", true)
      .order("role", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setError("Could not load the admin team.");
      return;
    }
    setMembers((data as Member[]) ?? []);
  }, [supabase]);

  

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) return setError("Enter a valid email address.");
    if (members.some((m) => m.email.toLowerCase() === value))
      return setError("This email is already on the team.");

    setBusy(true);

    const { data: existing, error: lookupError } = await supabase
      .from("admin_access")
      .select("id, role, is_active")
      .ilike("email", escapeLike(value))
      .maybeSingle();

    if (lookupError) {
      setBusy(false);
      return setError("Could not check this email. Try again.");
    }

    let failed = false;

    if (existing) {
      if (existing.role === "owner") {
        setBusy(false);
        return setError("That email belongs to the owner.");
      }
      const { error: updateError } = await supabase
        .from("admin_access")
        .update({ is_active: true })
        .eq("id", existing.id);
      failed = !!updateError;
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { error: insertError } = await supabase.from("admin_access").insert({
        email: value,
        role: "admin",
        is_active: true,
        added_by: user?.id,
        username
      });
      failed = !!insertError;
    }

    setBusy(false);

    if (failed) return setError("Could not add member. Only the owner can do this.");

    setEmail("");
    setUsername("");
    setSuccess(`${value} added. They must sign up with this email and verify it to get access.`);
    load();
  }

  async function removeMember(m: Member) {
    if (!confirm(`Remove ${m.email}? They will lose admin access immediately.`)) return;
    setError(null);
    setSuccess(null);
    





    const { error } = await supabase
      .from("admin_access")
      .update({ is_active: false })
      .eq("id", m.id);

    if (error) return setError("Could not remove member.");
    setSuccess(`${m.email} has been removed.`);
    load();
  
  }



  return (
    <section className="space-y-4 rounded-lg border border-yellow-600/40 h-auto p-10">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Admin team</h2>
        <span className="text-xs text-gray-500">{members.length} active</span>
      </div>

      {isOwner && (
        <form onSubmit={addMember} className="flex flex-col gap-5">

          <div className="flex flex-col items-center lg:flex-row gap-10">
          <input
            type="email"

            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@email.com"
            autoComplete="off"
            className="flex-1 w-full text-base rounded border px-3 py-2 h-15"
          />
            <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin-username-yearofentry"
            autoComplete="off"
            className="flex-1 w-full rounded border px-3 py-2 text-base h-15"
          />
          </div>
          <button
            disabled={busy}
            className="rounded bg-black px-4 py-6 text-sm font-medium text-yellow-500 disabled:opacity-50"
          >
            {busy ? "Adding..." : "Add member"}
          </button>
        </form>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-700">{success}</p>}

      <ul className="divide-y">
        {members.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">{m.email}</span>
              <AdminRoleBadge role={m.role} />
              {!m.auth_user_id && <AdminRoleBadge role={m.role} pending />}
            </div>

            {isOwner && m.role === "admin" && (
              <button
                onClick={() => removeMember(m)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            )}
          </li>
        ))}
        {members.length === 0 && (
          <li className="py-2 text-sm text-gray-500">No active admins found.</li>
        )}
      </ul>

      <p className="text-xs text-gray-500">
        Members sign up with their own email and password. You never see or set their password.
      </p>
    </section>
  );
}