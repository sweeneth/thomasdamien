import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { hashPassword } from "../lib/life/password";

const PORT = 3400 + Math.floor(Math.random() * 200);
const BASE = `http://127.0.0.1:${PORT}`;
const PASSWORD = "fixture-password";

let server: ChildProcess | undefined;
let cookie = "";

async function waitForServer() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(`${BASE}/life/login`);
      if (response.ok) return;
    } catch {
      // still starting
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Test server did not start");
}

function cookieFrom(response: Response) {
  const header = response.headers.getSetCookie?.() ?? [];
  const match = header.find((value) => value.startsWith("life_session="));
  return match?.split(";")[0] ?? "";
}

describe("life http gate", () => {
  before(async () => {
    const hash = await hashPassword(PASSWORD);
    const memoryDir = await mkdtemp(join(tmpdir(), "life-overlay-"));
    server = spawn("npx", ["next", "start", "-p", String(PORT)], {
      env: {
        ...process.env,
        NODE_ENV: "production",
        LIFE_PASSWORD_HASH: hash,
        LIFE_SESSION_SECRET: "test-session-secret-value",
        LIFE_CONTENT_MODE: "fixture",
        LIFE_BLOB_MODE: "memory",
        LIFE_BLOB_MEMORY_PATH: join(memoryDir, "overlay.json"),
      },
      stdio: "ignore",
    });
    await waitForServer();
  });

  after(() => {
    server?.kill("SIGTERM");
  });

  it("keeps logged-out pages and APIs closed", async () => {
    const page = await fetch(`${BASE}/life`, { redirect: "manual" });
    assert.equal(page.status, 307);
    const pageHtml = await page.text();
    assert.equal(pageHtml.includes("EXAMPLE ATLAS"), false);
    assert.equal(pageHtml.includes("Example Body"), false);

    const login = await fetch(`${BASE}/life/login`);
    const loginHtml = await login.text();
    assert.equal(login.status, 200);
    assert.equal(loginHtml.includes("EXAMPLE ATLAS"), false);
    assert.match(login.headers.get("x-robots-tag") || "", /noindex/);

    const api = await fetch(`${BASE}/api/life/export`);
    assert.equal(api.status, 401);
    const body = await api.text();
    assert.equal(body.includes("EXAMPLE ATLAS"), false);
  });

  it("opens the overview with a valid session and renders nav targets", async () => {
    const login = await fetch(`${BASE}/api/life/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: PASSWORD }),
    });
    assert.equal(login.status, 200);
    cookie = cookieFrom(login);
    assert.ok(cookie);

    const overview = await fetch(`${BASE}/life`, {
      headers: { cookie },
    });
    const html = await overview.text();
    assert.equal(overview.status, 200);
    assert.match(html, /EXAMPLE ATLAS/);
    assert.match(html, /Sample\. Fixture\. Only\./);
    assert.match(overview.headers.get("cache-control") || "", /no-store/);

    for (const path of [
      "/life/charter",
      "/life/north-star",
      "/life/pillars",
      "/life/pillars/example-body",
      "/life/2027",
      "/life/roadmap",
      "/life/work",
      "/life/learning",
      "/life/opportunities",
      "/life/reviews",
      "/life/archive",
    ]) {
      const response = await fetch(`${BASE}${path}`, { headers: { cookie } });
      assert.equal(response.status, 200, path);
    }
  });

  it("persists an opportunity classification in the overlay store", async () => {
    const write = await fetch(`${BASE}/api/life/opportunities`, {
      method: "POST",
      headers: {
        cookie,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        id: "example-opportunity",
        classification: "explore",
        notes: "Fixture note",
      }),
    });
    assert.equal(write.status, 200);

    const read = await fetch(`${BASE}/api/life/opportunities`, {
      headers: { cookie },
    });
    const payload = (await read.json()) as {
      opportunities: Record<string, { classification?: string; notes?: string }>;
    };
    assert.equal(payload.opportunities["example-opportunity"]?.classification, "explore");
    assert.equal(payload.opportunities["example-opportunity"]?.notes, "Fixture note");

    const page = await fetch(`${BASE}/life/opportunities`, { headers: { cookie } });
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.match(html, /<option value="explore" selected/);
    assert.match(html, /Fixture note/);
  });
});
