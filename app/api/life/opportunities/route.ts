import { NextResponse } from "next/server";
import { requireLifeApiSession } from "@/lib/life/auth";
import { applyPrivateHeaders } from "@/lib/life/headers";
import { relativeRedirect } from "@/lib/life/redirect";
import { readOverlay, writeOverlay } from "@/lib/life/overlay-store";
import { opportunityOverlaySchema } from "@/lib/life/schema";

function unauthorized() {
  const response = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  applyPrivateHeaders(response.headers);
  return response;
}

export async function GET() {
  if (!(await requireLifeApiSession())) return unauthorized();
  const overlay = await readOverlay();
  const response = NextResponse.json({ opportunities: overlay.opportunities });
  applyPrivateHeaders(response.headers);
  return response;
}

export async function POST(request: Request) {
  if (!(await requireLifeApiSession())) return unauthorized();

  const contentType = request.headers.get("content-type") || "";
  let id = "";
  let patch: unknown;
  if (contentType.includes("application/json")) {
    const body = (await request.json()) as { id?: string } & Record<string, unknown>;
    id = String(body.id ?? "");
    patch = body;
  } else {
    const form = await request.formData();
    id = String(form.get("id") ?? "");
    const classification = String(form.get("classification") ?? "");
    patch = {
      classification: classification === "" ? null : classification,
      notes: String(form.get("notes") ?? ""),
    };
  }

  if (!id) {
    const bad = NextResponse.json({ error: "Missing id" }, { status: 400 });
    applyPrivateHeaders(bad.headers);
    return bad;
  }

  const parsed = opportunityOverlaySchema.safeParse(patch);
  if (!parsed.success) {
    const bad = NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    applyPrivateHeaders(bad.headers);
    return bad;
  }

  const overlay = await readOverlay();
  overlay.opportunities[id] = {
    ...overlay.opportunities[id],
    ...parsed.data,
  };
  await writeOverlay(overlay);

  if (!contentType.includes("application/json")) {
    return relativeRedirect("/life/opportunities");
  }

  const response = NextResponse.json({
    id,
    opportunity: overlay.opportunities[id],
  });
  applyPrivateHeaders(response.headers);
  return response;
}
