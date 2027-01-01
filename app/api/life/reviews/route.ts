import { NextResponse } from "next/server";
import { requireLifeApiSession } from "@/lib/life/auth";
import { applyPrivateHeaders } from "@/lib/life/headers";
import { relativeRedirect } from "@/lib/life/redirect";
import { readOverlay, writeOverlay } from "@/lib/life/overlay-store";

function unauthorized() {
  const response = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  applyPrivateHeaders(response.headers);
  return response;
}

export async function GET() {
  if (!(await requireLifeApiSession())) return unauthorized();
  const overlay = await readOverlay();
  const response = NextResponse.json({ reviews: overlay.reviews });
  applyPrivateHeaders(response.headers);
  return response;
}

export async function POST(request: Request) {
  if (!(await requireLifeApiSession())) return unauthorized();

  const contentType = request.headers.get("content-type") || "";
  let id = "";
  let answers: Record<string, string> = {};

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as {
      id?: string;
      answers?: Record<string, string>;
    };
    id = String(body.id ?? "");
    answers = body.answers ?? {};
  } else {
    const form = await request.formData();
    id = String(form.get("id") ?? "");
    for (const [key, value] of form.entries()) {
      if (key === "id") continue;
      answers[key] = String(value);
    }
  }

  if (!id) {
    const bad = NextResponse.json({ error: "Missing id" }, { status: 400 });
    applyPrivateHeaders(bad.headers);
    return bad;
  }

  const overlay = await readOverlay();
  overlay.reviews[id] = {
    answers,
    updatedAt: new Date().toISOString(),
  };
  await writeOverlay(overlay);

  if (!contentType.includes("application/json")) {
    return relativeRedirect("/life/reviews");
  }

  const response = NextResponse.json({ id, review: overlay.reviews[id] });
  applyPrivateHeaders(response.headers);
  return response;
}
