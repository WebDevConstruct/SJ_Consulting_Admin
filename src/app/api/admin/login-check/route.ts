import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DEVICE_COOKIE = "sj_admin_device";

async function sha256(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function describeDevice(ua: string) {
  const browser = /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /Chrome\//.test(ua) ? "Chrome"
    : /Firefox\//.test(ua) ? "Firefox"
    : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows"
    : /Android/.test(ua) ? "Android"
    : /iPhone|iPad/.test(ua) ? "iOS"
    : /Mac OS/.test(ua) ? "macOS"
    : /Linux/.test(ua) ? "Linux" : "Unknown OS";
  return `${browser} on ${os}`;
}

export async function POST() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const jar = await cookies();
  const h = await headers();

  const deviceId = jar.get(DEVICE_COOKIE)?.value ?? crypto.randomUUID();
  const device = describeDevice(h.get("user-agent") ?? "");
  const alertToken = crypto.randomUUID() + crypto.randomUUID();

  const { data: isNewDevice, error } = await supabase.rpc("admin_register_login", {
    p_device_hash: await sha256(deviceId),
    p_label: device,
    p_token_hash: await sha256(alertToken),
  });

  if (error) {
    console.log(error);
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  if (isNewDevice) {
    console.log("isNewDevice", isNewDevice)
    try {
      await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY!,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          templateId: Number(process.env.BREVO_LOGIN_ALERT_TEMPLATE_ID),
          to: [{ email: user.email }],
          params: {
            name: user.user_metadata?.full_name ?? user.email,
            device,
            country: h.get("cf-ipcountry") ?? "Unknown",
            time:
              new Date().toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) + " (WAT)",
            notMeUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/admin/security/not-me?token=${alertToken}`,
          },
        }),
      });
    } catch {
      // never block sign-in because the email provider failed
    }
  }

  const res = NextResponse.json({ ok: true, newDevice: !!isNewDevice });
  res.cookies.set(DEVICE_COOKIE, deviceId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}