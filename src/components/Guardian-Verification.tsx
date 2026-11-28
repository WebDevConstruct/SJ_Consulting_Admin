"use client";

import { useEffect, useState } from "react";
import {
  Copy,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type LinkState =
  | "available"
  | "expired"
  | "used"
  | "missing_request"
  | "missing_matching_link"
  | "consent_recorded"
  | "not_pending";

type QueueEntry = {
  user_id: string;
  username: string;
  registered_at: string;
  user_verified: boolean;
  guardian_consent: string;
  consent_id: string | null;
  guardian_whatsapp: string | null;
  consent_status: string | null;
  expires_at: string | null;
  link_state: LinkState;
};

type QueueResponse = {
  items: QueueEntry[];
  total: number;
  limit: number;
  offset: number;
};

type GuardianLink = {
  consent_id: string;
  username: string;
  guardian_whatsapp: string;
  consent_url: string;
  expires_at: string;
};

const PAGE_SIZE = 25;

const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-sm " +
  "border border-paper-line px-3 py-2 text-sm transition " +
  "hover:bg-gold-400/10 disabled:cursor-not-allowed " +
  "disabled:opacity-40 focus-visible:outline " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-gold-500 dark:border-ink-line";

const linkLabels: Record<LinkState, string> = {
  available: "Ready to share",
  expired: "Consent link expired",
  used: "Consent link already used",
  missing_request: "No consent request",
  missing_matching_link: "No matching consent link",
  consent_recorded: "Consent recorded",
  not_pending: "Request not pending",
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function normalisePhone(value: string): string | null {
  const input = value.trim();

  if (!/^\+?[\d\s().-]+$/.test(input)) return null;

  let digits = input.replace(/\D/g, "");

  if (digits.startsWith("00234")) {
    digits = digits.slice(2);
  }

  if (/^0[789]\d{9}$/.test(digits)) {
    digits = `234${digits.slice(1)}`;
  }

  return /^234[789]\d{9}$/.test(digits) ? digits : null;
}

function createMessage(link: GuardianLink) {
  return [
    "Hello,",
    "",
    "This is SJ Consults, the organisation behind SJ EduHub.",
    "",
    `The student account "${link.username}" has registered on SJ EduHub, and this number was supplied as the parent or guardian contact.`,
    "",
    "Please review the guardian-consent information using the secure link below. Complete the form only if you are the student's parent or authorised legal guardian.",
    "",
    link.consent_url,
    "",
    `Deadline: ${formatDate(link.expires_at)} (Nigeria time).`,
    "",
    "This guardian-consent link was generated after the student's successful registration. It expires 48 hours after issuance; this message does not extend that deadline.",
    "",
    "If you are not the intended guardian, please do not complete the form. Contact SJ Consults so the record can be corrected.",
    "",
    "Please do not send passwords or payment details in this chat.",
    "",
    "SJ Consults / SJ EduHub",
    "sjconsults@gmail.com",
    "09131675598",
  ].join("\n");
}

function isGuardianLink(value: unknown): value is GuardianLink {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<GuardianLink>;

  return (
    typeof item.consent_id === "string" &&
    typeof item.username === "string" &&
    typeof item.guardian_whatsapp === "string" &&
    typeof item.consent_url === "string" &&
    typeof item.expires_at === "string" &&
    Number.isFinite(Date.parse(item.expires_at))
  );
}

function friendlyError(error: unknown) {
  const message =
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
      ? error.message
      : "";

  if (message.includes("ADMIN_ACCESS_REQUIRED")) {
    return "An active administrator account is required.";
  }

  if (message.includes("UNAUTHENTICATED")) {
    return "Your session has ended. Please sign in again.";
  }

  if (
    message.includes(
      "NO_ACTIVE_MATCHING_GUARDIAN_CONSENT_LINK",
    )
  ) {
    return (
      "No active matching guardian-consent link is available. " +
      "The link may be expired, used, superseded, or not linked " +
      "to this consent request."
    );
  }

  return "The request could not be completed. Please try again.";
}

export default function GuardianVerificationPage() {
  const [supabase] = useState(() => createClient());

  const [items, setItems] = useState<QueueEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeConsentId, setActiveConsentId] =
    useState<string | null>(null);

  const [selected, setSelected] =
    useState<GuardianLink | null>(null);

  const [recipientChecked, setRecipientChecked] =
    useState(false);

  const [notice, setNotice] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    async function loadQueue() {
      setLoading(true);
      setError(null);

      try {
        const { data, error: rpcError } = await supabase.rpc(
          "admin_guardian_verification_queue",
          {
            p_search: search,
            p_limit: PAGE_SIZE,
            p_offset: page * PAGE_SIZE,
          },
        );

        if (rpcError) throw rpcError;

        if (cancelled) return;

        // Keep generated database types aligned with this RPC.
        const result = data as QueueResponse;

        if (
          !result ||
          !Array.isArray(result.items) ||
          typeof result.total !== "number"
        ) {
          throw new Error("INVALID_QUEUE_RESPONSE");
        }

        setItems(result.items);
        setTotal(result.total);
      } catch (requestError) {
        if (cancelled) return;

        setItems([]);
        setTotal(0);
        setError(friendlyError(requestError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadQueue();

    return () => {
      cancelled = true;
    };
  }, [supabase, search, page, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRefreshKey((value) => value + 1);
    }, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selected) return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1_000);

    return () => window.clearInterval(timer);
  }, [selected]);

  function closePreview() {
    setSelected(null);
    setRecipientChecked(false);
    setNotice(null);
  }

  async function prepareMessage(entry: QueueEntry) {
    if (!entry.consent_id) return;

    // Clear any previously retrieved guardian link.
    setSelected(null);
    setRecipientChecked(false);
    setNotice(null);
    setActiveConsentId(entry.consent_id);

    try {
      const { data, error: rpcError } = await supabase.rpc(
        "admin_get_existing_guardian_link",
        {
          p_consent_id: entry.consent_id,
        },
      );

      if (rpcError) throw rpcError;

      if (!isGuardianLink(data)) {
        throw new Error("INVALID_LINK_RESPONSE");
      }

      // Only allow the expected consent destination.
      const url = new URL(data.consent_url);

      if (
        url.origin !== "https://sjeduhub.com" ||
        url.pathname !== "/guardian-consent" ||
        !url.searchParams.get("token")
      ) {
        throw new Error("INVALID_CONSENT_DESTINATION");
      }

      setNow(Date.now());
      setSelected(data);
    } catch (requestError) {
      setNotice(friendlyError(requestError));
    } finally {
      setActiveConsentId(null);
    }
  }

  async function copyMessage() {
    if (!selected || !canShare) return;

    try {
      await navigator.clipboard.writeText(
        createMessage(selected),
      );
      setNotice("Message copied. It has not been sent.");
    } catch {
      setNotice(
        "Automatic copying failed. You can select and copy the message from the preview.",
      );
    }
  }

  const phone = selected
    ? normalisePhone(selected.guardian_whatsapp)
    : null;

  const expired =
    !selected ||
    now === null ||
    Date.parse(selected.expires_at) <= now;

  const canShare =
    Boolean(selected && phone) &&
    recipientChecked &&
    !expired;

  const whatsappUrl =
    selected && phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(
          createMessage(selected),
        )}`
      : null;

  return (
    <main className="min-h-screen bg-paper-surface px-4 py-8 text-ink dark:bg-ink dark:text-paper-surface sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <ShieldCheck
              aria-hidden="true"
              className="h-7 w-7 text-gold-600 dark:text-gold-300"
              strokeWidth={1.6}
            />

            <p className="mt-4 text-xs uppercase tracking-[0.15em] text-gold-700 dark:text-gold-300">
              SJ EduHub · Administration
            </p>

            <h1 className="mt-2 font-display text-3xl">
              Guardian consent
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-current/60">
              Review minors awaiting verification or guardian
              consent. Retrieve the guardian-consent link
              generated after successful registration and
              prepare a message for the checked guardian contact.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            className={buttonClass}
            onClick={() => {
              setRefreshKey((value) => value + 1);
            }}
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>
        </header>

        <div className="mt-6 rounded-sm border border-gold-400/30 bg-gold-400/5 p-4 text-sm leading-6 text-current/70">
          Guardian-consent links retain their original 48-hour
          deadline. Retrieving or sharing a link does not
          regenerate it, extend its validity, or approve consent.
        </div>

        {notice && (
          <p
            role="status"
            className="mt-4 text-sm leading-6 text-current/75"
          >
            {notice}
          </p>
        )}

        <section
          aria-label="Guardian-consent queue"
          className="mt-6 overflow-hidden rounded-sm border border-paper-line bg-paper-soft dark:border-ink-line dark:bg-ink-surface"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-paper-line p-4 dark:border-ink-line">
            <div>
              <p className="text-sm font-medium">
                Pending account checks
              </p>

              <p className="mt-1 text-xs text-current/50">
                {total} matching accounts · refreshes every minute
              </p>
            </div>

            <div>
              <label
                htmlFor="guardian-search"
                className="sr-only"
              >
                Search student usernames
              </label>

              <input
                id="guardian-search"
                type="search"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value);
                }}
                placeholder="Search username"
                className="w-full rounded-sm border border-paper-line bg-paper-surface px-3 py-2 text-sm outline-none focus:border-gold-500 dark:border-ink-line dark:bg-ink-soft sm:w-64"
              />
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="p-6 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          ) : loading ? (
            <p
              role="status"
              className="p-6 text-sm text-current/60"
            >
              Loading guardian-consent requests…
            </p>
          ) : items.length === 0 ? (
            <p className="p-6 text-sm text-current/60">
              No matching accounts are awaiting verification
              or guardian consent.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Underage students awaiting verification
                  or guardian consent
                </caption>

                <thead className="border-b border-paper-line text-xs text-current/50 dark:border-ink-line">
                  <tr>
                    {[
                      "Student",
                      "Guardian WhatsApp",
                      "Account checks",
                      "Consent link",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="whitespace-nowrap px-4 py-3 font-medium"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-paper-line dark:divide-ink-line">
                  {items.map((entry) => (
                    <tr key={entry.user_id}>
                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {entry.username}
                        </p>

                        <p className="mt-1 whitespace-nowrap text-xs text-current/50">
                          {formatDate(entry.registered_at)}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        {entry.guardian_whatsapp ??
                          "Not supplied"}
                      </td>

                      <td className="px-4 py-4 text-xs leading-6">
                        <p>
                          Verified:{" "}
                          {entry.user_verified ? "Yes" : "No"}
                        </p>
                        <p>
                          Consent: {entry.guardian_consent}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="whitespace-nowrap text-xs">
                          {linkLabels[entry.link_state]}
                        </p>

                        <p className="mt-1 whitespace-nowrap text-xs text-current/50">
                          {formatDate(entry.expires_at)}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          className={`${buttonClass} whitespace-nowrap`}
                          disabled={
                            entry.link_state !== "available" ||
                            activeConsentId !== null
                          }
                          onClick={() => {
                            void prepareMessage(entry);
                          }}
                        >
                          <MessageCircle
                            aria-hidden="true"
                            className="h-4 w-4"
                          />

                          {activeConsentId === entry.consent_id
                            ? "Retrieving…"
                            : "Prepare message"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-paper-line p-4 dark:border-ink-line">
            <button
              type="button"
              className={buttonClass}
              disabled={loading || page === 0}
              onClick={() => {
                setPage((value) => value - 1);
              }}
            >
              Previous
            </button>

            <span className="text-xs text-current/50">
              Page {page + 1}
            </span>

            <button
              type="button"
              className={buttonClass}
              disabled={
                loading ||
                (page + 1) * PAGE_SIZE >= total
              }
              onClick={() => {
                setPage((value) => value + 1);
              }}
            >
              Next
            </button>
          </div>
        </section>

        {selected && (
          <section
            aria-labelledby="message-preview-title"
            className="mt-6 rounded-sm border border-gold-400/40 bg-paper-soft p-5 dark:bg-ink-surface sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="message-preview-title"
                  className="font-display text-xl"
                >
                  Guardian-consent message
                </h2>

                <p className="mt-2 text-sm text-current/60">
                  Student: {selected.username}
                </p>

                <p className="mt-1 text-sm text-current/60">
                  Recipient:{" "}
                  {phone ? `+${phone}` : "Invalid number"}
                </p>

                <p className="mt-1 text-xs text-current/50">
                  Expires: {formatDate(selected.expires_at)}
                  {" "}· Nigeria time
                </p>
              </div>

              <button
                type="button"
                aria-label="Close message preview"
                className={buttonClass}
                onClick={closePreview}
              >
                <X
                  aria-hidden="true"
                  className="h-4 w-4"
                />
              </button>
            </div>

            <label
              htmlFor="guardian-message"
              className="mt-5 block text-xs text-current/50"
            >
              Message template
            </label>

            <textarea
              id="guardian-message"
              readOnly
              value={createMessage(selected)}
              rows={18}
              className="mt-2 w-full resize-y rounded-sm border border-paper-line bg-paper-surface p-4 text-sm leading-6 outline-none focus:border-gold-500 dark:border-ink-line dark:bg-ink-soft"
            />

            <label className="mt-4 flex items-start gap-3 text-sm leading-6">
              <input
                type="checkbox"
                checked={recipientChecked}
                onChange={(event) => {
                  setRecipientChecked(event.target.checked);
                }}
                className="mt-1 h-4 w-4 accent-amber-600"
              />

              <span>
                I have independently checked that this is the
                intended parent or guardian’s WhatsApp number.
                This does not approve guardian consent.
              </span>
            </label>

            {!phone && (
              <p
                role="alert"
                className="mt-3 text-sm text-red-600 dark:text-red-400"
              >
                The supplied number is not in a supported
                Nigerian mobile-number format. Correct the
                guardian contact through the authorised process.
              </p>
            )}

            {expired && (
              <p
                role="alert"
                className="mt-3 text-sm text-red-600 dark:text-red-400"
              >
                This guardian-consent link has expired.
                Sharing is disabled.
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!canShare}
                className={buttonClass}
                onClick={() => void copyMessage()}
              >
                <Copy
                  aria-hidden="true"
                  className="h-4 w-4"
                />
                Copy message
              </button>

              {canShare && whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className={`${buttonClass} border-gold-400/50 bg-gold-400/10`}
                >
                  <MessageCircle
                    aria-hidden="true"
                    className="h-4 w-4"
                  />
                  Open WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className={buttonClass}
                >
                  Open WhatsApp
                </button>
              )}
            </div>

            <p className="mt-4 text-xs leading-6 text-current/50">
              Review the recipient and message in WhatsApp,
              then press Send. This page does not send messages
              automatically or confirm delivery. The recipient
              check is not saved as a verification audit record.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}