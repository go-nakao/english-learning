import { NextResponse } from "next/server";

import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  accessCookieMaxAge,
  backendBaseUrl,
  cookieBaseOptions,
  refreshCookieMaxAge,
} from "@/lib/server/backend-proxy";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 });
  }

  const res = await fetch(`${backendBaseUrl()}/api/v1/auth/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return NextResponse.json(data, { status: res.status });
  }

  const access = typeof data.access === "string" ? data.access : "";
  const refresh = typeof data.refresh === "string" ? data.refresh : "";
  if (!access || !refresh) {
    return NextResponse.json({ detail: "Unexpected auth response" }, { status: 502 });
  }

  const response = NextResponse.json({ ok: true });
  const base = cookieBaseOptions();
  response.cookies.set(ACCESS_COOKIE, access, { ...base, maxAge: accessCookieMaxAge() });
  response.cookies.set(REFRESH_COOKIE, refresh, { ...base, maxAge: refreshCookieMaxAge() });
  return response;
}
