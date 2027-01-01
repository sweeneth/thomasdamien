import { NextResponse } from "next/server";
import { requireLifeApiSession } from "@/lib/life/auth";
import { loadLifeContent } from "@/lib/life/content-source";
import { applyPrivateHeaders } from "@/lib/life/headers";
import { readOverlay } from "@/lib/life/overlay-store";

export async function GET() {
  if (!(await requireLifeApiSession())) {
    const denied = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    applyPrivateHeaders(denied.headers);
    return denied;
  }

  try {
    const [content, overlay] = await Promise.all([
      loadLifeContent(),
      readOverlay(),
    ]);
    const response = NextResponse.json({
      exportedAt: new Date().toISOString(),
      content,
      overlay,
    });
    applyPrivateHeaders(response.headers);
    response.headers.set(
      "Content-Disposition",
      'attachment; filename="life-architecture-export.json"',
    );
    return response;
  } catch {
    const failed = NextResponse.json(
      { error: "Export unavailable" },
      { status: 503 },
    );
    applyPrivateHeaders(failed.headers);
    return failed;
  }
}
