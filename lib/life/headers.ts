export const LIFE_PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow",
} as const;

export function applyPrivateHeaders(headers: Headers) {
  for (const [key, value] of Object.entries(LIFE_PRIVATE_HEADERS)) {
    headers.set(key, value);
  }
}
