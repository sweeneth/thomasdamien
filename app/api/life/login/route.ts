import { NextResponse } from "next/server";
import { LIFE_COOKIE, sessionCookieOptions } from "@/lib/life/cookies";
import { applyPrivateHeaders } from "@/lib/life/headers";
import { verifyPassword } from "@/lib/life/password";
import { relativeRedirect } from "@/lib/life/redirect";
import {
  clientKey,
  consumeLoginAttempt,
  resetLoginAttempts,
} from "@/lib/life/rate-limit";
import { createSessionToken } from "@/lib/life/session-token";

function safeNext(value: string | null) {
  if (!value) return "/life";
  if (!value.startsWith("/life") || value.startsWith("/life/login")) {
    return "/life";
  }
  return value;
}

async function readCredentials(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as {
      password?: string;
      next?: string;
    };
    return {
      password: body.password ?? "",
      next: safeNext(body.next ?? null),
      json: true,
    };
  }
  const form = await request.formData();
  return {
    password: String(form.get("password") ?? ""),
    next: safeNext(String(form.get("next") ?? "")),
    json: false,
  };
}

export async function POST(request: Request) {
  const key = clientKey(request);
  const limit = consumeLoginAttempt(key);
  if (!limit.allowed) {
    const denied = NextResponse.json(
      { error: "Too many attempts" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
    applyPrivateHeaders(denied.headers);
    return denied;
  }

  const { password, next, json } = await readCredentials(request);
  const ok = await verifyPassword(password, process.env.LIFE_PASSWORD_HASH);
  if (!ok) {
    if (json) {
      const denied = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      applyPrivateHeaders(denied.headers);
      return denied;
    }
    return relativeRedirect("/life/login?error=1");
  }

  const token = createSessionToken();
  if (!token) {
    const failed = NextResponse.json(
      { error: "Auth is not configured" },
      { status: 503 },
    );
    applyPrivateHeaders(failed.headers);
    return failed;
  }

  resetLoginAttempts(key);
  const response = json
    ? NextResponse.json({ ok: true })
    : relativeRedirect(next);
  response.cookies.set(LIFE_COOKIE, token, sessionCookieOptions());
  applyPrivateHeaders(response.headers);
  return response;
}
