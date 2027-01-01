import { NextResponse } from "next/server";
import { requireLifeApiSession } from "@/lib/life/auth";
import { applyPrivateHeaders } from "@/lib/life/headers";

export async function GET() {
  if (!(await requireLifeApiSession())) {
    const denied = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    applyPrivateHeaders(denied.headers);
    return denied;
  }
  const response = NextResponse.json({ ok: true });
  applyPrivateHeaders(response.headers);
  return response;
}
