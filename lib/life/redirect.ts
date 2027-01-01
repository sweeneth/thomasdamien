import { NextResponse } from "next/server";
import { applyPrivateHeaders } from "./headers";

export function relativeRedirect(path: string, status = 303) {
  const response = new NextResponse(null, {
    status,
    headers: { Location: path },
  });
  applyPrivateHeaders(response.headers);
  return response;
}
