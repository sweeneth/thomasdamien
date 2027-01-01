import { createHmac, timingSafeEqual } from "node:crypto";
import {
  LIFE_SESSION_MAX_AGE_SEC,
  LIFE_SESSION_VERSION,
} from "./constants";

export type LifeSession = {
  v: number;
  exp: number;
};

function secret(): string | null {
  const value = process.env.LIFE_SESSION_SECRET;
  return value && value.length >= 16 ? value : null;
}

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decode(value: string): string | null {
  try {
    return Buffer.from(value, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function createSessionToken(now = Date.now()): string | null {
  const key = secret();
  if (!key) return null;
  const session: LifeSession = {
    v: LIFE_SESSION_VERSION,
    exp: Math.floor(now / 1000) + LIFE_SESSION_MAX_AGE_SEC,
  };
  const payload = encode(JSON.stringify(session));
  return `${payload}.${sign(payload, key)}`;
}

export function verifySessionToken(
  token: string | undefined,
  now = Date.now(),
): LifeSession | null {
  const key = secret();
  if (!key || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;
  if (!safeEqual(signature, sign(payload, key))) return null;
  const json = decode(payload);
  if (!json) return null;
  try {
    const parsed = JSON.parse(json) as LifeSession;
    if (parsed.v !== LIFE_SESSION_VERSION) return null;
    if (typeof parsed.exp !== "number") return null;
    if (parsed.exp * 1000 <= now) return null;
    return parsed;
  } catch {
    return null;
  }
}
