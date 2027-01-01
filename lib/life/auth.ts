import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LIFE_COOKIE, LIFE_LOGIN_PATH } from "./constants";
import { verifySessionToken } from "./session-token";

export async function getLifeSession() {
  const token = (await cookies()).get(LIFE_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function requireLifeSession() {
  const session = await getLifeSession();
  if (!session) redirect(LIFE_LOGIN_PATH);
  return session;
}

export async function requireLifeApiSession() {
  const session = await getLifeSession();
  if (!session) {
    return null;
  }
  return session;
}
