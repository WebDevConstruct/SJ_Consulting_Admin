"use client";

import { useId, useState } from "react";

export function AdminAuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen bg-ink text-ivory lg:grid-cols-2">
      {/* Brand panel: desktop only */}
      <aside className="bg-ledger-dark relative hidden flex-col justify-between border-r border-ink-line bg-ink-soft p-12 lg:flex">
        <div>
          <p className="font-display text-2xl tracking-tightest text-gold-400">SJ EduHub</p>
          <p className="mt-1 text-xs uppercase tracking-[0.25em] text-gold-600">Admin console</p>
        </div>

        <div className="max-w-md">
          <div className="mb-6 h-1 w-20 rounded-full bg-gold-metal" />
          <h2 className="font-display text-4xl leading-tight tracking-tightest text-ivory">
            One team. <span className="text-gold-300">Every action accountable.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory/60">
            Every admin signs in with their own account. Every announcement, approval and change
            is traceable to the person who made it.
          </p>
        </div>

        <p className="text-xs text-ivory/40">Powered by SJ Consults &middot; Built by WebDevConstruct Consulting</p>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <p className="font-display text-2xl tracking-tightest text-gold-400">SJ EduHub</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-gold-600">Admin console</p>
          </div>

          <div className="rounded-2xl border border-ink-line bg-ink-surface p-6 shadow-gold sm:p-8">
            <div className="mb-6 h-1 w-14 rounded-full bg-gold-metal" />
            <h1 className="font-display text-2xl tracking-tightest text-ivory sm:text-3xl">{title}</h1>
            <p className="mt-2 text-sm text-ivory/60">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>

          {footer && <div className="mt-6 text-center text-sm text-ivory/60">{footer}</div>}
        </div>
      </section>
    </main>
  );
}

const inputClass =
  "w-full rounded-lg border border-ink-line bg-ink-soft px-4 py-3 text-sm text-ivory placeholder:text-ivory/30 " +
  "outline-none transition focus:border-gold-400 focus:ring-2 focus:ring-gold-400/30";

export function AdminAuthInput({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gold-300">
        {label}
      </label>
      <input id={id} {...props} className={inputClass} />
    </div>
  );
}

export function AdminPasswordInput({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gold-300">
        {label}
      </label>
      <div className="relative">
        <input id={id} {...props} type={show ? "text" : "password"} className={`${inputClass} pr-16`} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-3 text-xs font-medium text-gold-400 hover:text-gold-200"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export function AdminAuthButton({
  busy,
  busyText,
  children,
}: {
  busy: boolean;
  busyText: string;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={busy}
      className="w-full rounded-lg bg-gold-metal px-4 py-3 text-sm font-semibold text-ink shadow-gold transition
                 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold-300 focus:ring-offset-2
                 focus:ring-offset-ink-surface disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? busyText : children}
    </button>
  );
}

export function AdminAuthMessage({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
  const styles =
    type === "error"
      ? "border-red-500/40 bg-red-500/10 text-red-300"
      : "border-gold-400/40 bg-gold-400/10 text-gold-100";
  return (
    <p role={type === "error" ? "alert" : "status"} className={`rounded-lg border px-4 py-3 text-sm ${styles}`}>
      {children}
    </p>
  );
}