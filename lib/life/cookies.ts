import { LIFE_COOKIE, LIFE_SESSION_MAX_AGE_SEC } from "./constants";

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: LIFE_SESSION_MAX_AGE_SEC,
  };
}

export { LIFE_COOKIE };
