import { NextRequest, NextResponse } from "next/server";

export const ACCESS_COOKIE = "access";
export const REFRESH_COOKIE = "refresh";

export function backendBaseUrl(): string {
  const url = process.env.BACKEND_INTERNAL_URL ?? "http://127.0.0.1:8000";
  return url.replace(/\/$/, "");
}

export function cookieBaseOptions(): {
  httpOnly: boolean;
  sameSite: "lax";
  secure: boolean;
  path: string;
} {
  const secure = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  };
}

export function accessCookieMaxAge(): number {
  const minutes = Number(process.env.JWT_ACCESS_MINUTES ?? "30");
  return 60 * (Number.isFinite(minutes) ? minutes : 30);
}

export function refreshCookieMaxAge(): number {
  const days = Number(process.env.JWT_REFRESH_DAYS ?? "7");
  return 60 * 60 * 24 * (Number.isFinite(days) ? days : 7);
}

async function refreshTokens(refresh: string): Promise<{ access: string; refresh?: string } | null> {
  const res = await fetch(`${backendBaseUrl()}/api/v1/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) return null;
  return res.json();
}

async function forwardOnce(
  req: Request,
  upstreamPath: string,
  method: string,
  accessToken: string | undefined,
  search: string,
): Promise<Response> {
  const url = `${backendBaseUrl()}/api/v1/${upstreamPath}${search}`;
  const headers = new Headers();
  const accept = req.headers.get("accept");
  headers.set("Accept", accept ?? "application/json");
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const init: RequestInit & { duplex?: string } = { method, headers };

  if (!["GET", "HEAD"].includes(method)) {
    const contentType = req.headers.get("content-type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    }
    if (req.body) {
      init.body = req.body;
      init.duplex = "half";
    }
  }

  return fetch(url, init);
}

function copyBackendResponse(backendRes: Response): NextResponse {
  const passthroughHeaders = new Headers();
  backendRes.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (
      lower === "content-encoding" ||
      lower === "transfer-encoding" ||
      lower === "connection"
    ) {
      return;
    }
    passthroughHeaders.set(key, value);
  });

  return new NextResponse(backendRes.body, {
    status: backendRes.status,
    statusText: backendRes.statusText,
    headers: passthroughHeaders,
  });
}

export async function proxyToBackend(req: NextRequest, pathSegments: string[]): Promise<NextResponse> {
  const upstreamPath = pathSegments.join("/");
  const method = req.method.toUpperCase();
  const search = req.nextUrl.search;

  const retryReq = req.clone();
  const access = req.cookies.get(ACCESS_COOKIE)?.value;
  let backendRes = await forwardOnce(req, upstreamPath, method, access, search);

  if (backendRes.status !== 401) {
    return copyBackendResponse(backendRes);
  }

  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!refresh) {
    return copyBackendResponse(backendRes);
  }

  const tokens = await refreshTokens(refresh);
  if (!tokens?.access) {
    const cleared = NextResponse.json({ detail: "Unauthorized" }, { status: 401 });
    cleared.cookies.delete(ACCESS_COOKIE);
    cleared.cookies.delete(REFRESH_COOKIE);
    return cleared;
  }

  backendRes = await forwardOnce(retryReq, upstreamPath, method, tokens.access, search);

  const response = copyBackendResponse(backendRes);
  const base = cookieBaseOptions();
  response.cookies.set(ACCESS_COOKIE, tokens.access, {
    ...base,
    maxAge: accessCookieMaxAge(),
  });
  if (tokens.refresh) {
    response.cookies.set(REFRESH_COOKIE, tokens.refresh, {
      ...base,
      maxAge: refreshCookieMaxAge(),
    });
  }
  return response;
}
