import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../lib/life/password";
import { parseLifeContent } from "../lib/life/schema";
import {
  createSessionToken,
  verifySessionToken,
} from "../lib/life/session-token";

process.env.LIFE_SESSION_SECRET = "test-session-secret-value";

describe("life password", () => {
  it("verifies a matching scrypt hash", async () => {
    const hash = await hashPassword("correct-horse");
    assert.equal(await verifyPassword("correct-horse", hash), true);
    assert.equal(await verifyPassword("wrong", hash), false);
  });
});

describe("life session", () => {
  it("accepts a freshly signed token and rejects tampering", () => {
    const token = createSessionToken();
    assert.ok(token);
    assert.ok(verifySessionToken(token ?? undefined));
    assert.equal(verifySessionToken(`${token}x`), null);
    assert.equal(verifySessionToken(undefined), null);
  });
});

describe("life schema", () => {
  it("accepts the fake fixture and rejects malformed content", async () => {
    const dir = join(process.cwd(), "test/fixtures/life-content");
    const files = [
      "overview.json",
      "charter.json",
      "north-star.json",
      "pillars.json",
      "outcomes.json",
      "quarters.json",
      "milestones.json",
      "initiatives.json",
      "books.json",
      "programs.json",
      "opportunities.json",
      "reviews.json",
      "archive.json",
    ];
    const [
      overview,
      charter,
      northStar,
      pillars,
      outcomes,
      quarters,
      milestones,
      initiatives,
      books,
      programs,
      opportunities,
      reviews,
      archive,
    ] = await Promise.all(
      files.map(async (file) =>
        JSON.parse(await readFile(join(dir, file), "utf8")),
      ),
    );
    const content = parseLifeContent({
      overview,
      charter,
      northStar,
      pillars,
      outcomes,
      quarters,
      milestones,
      initiatives,
      books,
      programs,
      opportunities,
      reviews,
      archive,
    });
    assert.equal(content.overview.kicker, "EXAMPLE ATLAS");
    assert.throws(() => parseLifeContent({ overview: {} }));
  });
});
