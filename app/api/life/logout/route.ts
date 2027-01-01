import { LIFE_COOKIE, sessionCookieOptions } from "@/lib/life/cookies";
import { relativeRedirect } from "@/lib/life/redirect";

export async function POST() {
  const response = relativeRedirect("/life/login");
  response.cookies.set(LIFE_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  return response;
}
