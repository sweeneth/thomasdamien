import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  LIFE_CONTENT_FILES,
  type LifeContentFile,
} from "./constants";
import { parseLifeContent, type LifeContent } from "./schema";

type CacheEntry = {
  expiresAt: number;
  content: LifeContent;
};

const CACHE_TTL_MS = 60_000;
let cache: CacheEntry | null = null;

export class LifeContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LifeContentError";
  }
}

function contentMode(): "fixture" | "github" {
  const explicit = process.env.LIFE_CONTENT_MODE;
  if (explicit === "fixture" || explicit === "github") return explicit;
  if (process.env.LIFE_CONTENT_GITHUB_TOKEN) return "github";
  if (process.env.NODE_ENV !== "production") return "fixture";
  throw new LifeContentError("Life Architecture content is not configured.");
}

function fixtureDir() {
  return (
    process.env.LIFE_CONTENT_FIXTURE_DIR ||
    join(process.cwd(), "test/fixtures/life-content")
  );
}

async function readJsonFile(dir: string, file: LifeContentFile) {
  const raw = await readFile(join(dir, file), "utf8");
  return JSON.parse(raw) as unknown;
}

async function loadFixtureContent(): Promise<LifeContent> {
  const dir = fixtureDir();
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
    LIFE_CONTENT_FILES.map((file) => readJsonFile(dir, file)),
  );
  return parseLifeContent({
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
}

async function readGithubFile(file: LifeContentFile): Promise<unknown> {
  const token = process.env.LIFE_CONTENT_GITHUB_TOKEN;
  const repo = process.env.LIFE_CONTENT_GITHUB_REPO;
  const ref = process.env.LIFE_CONTENT_GITHUB_REF || "main";
  const prefix = (process.env.LIFE_CONTENT_GITHUB_PATH || "content").replace(
    /^\/|\/$/g,
    "",
  );
  if (!token || !repo) {
    throw new LifeContentError("Life Architecture content is not configured.");
  }
  const path = prefix ? `${prefix}/${file}` : file;
  const url = `https://api.github.com/repos/${repo}/contents/${path}?ref=${encodeURIComponent(ref)}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.raw",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new LifeContentError("Life Architecture content could not be loaded.");
  }
  return (await response.json()) as unknown;
}

async function loadGithubContent(): Promise<LifeContent> {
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
  ] = await Promise.all(LIFE_CONTENT_FILES.map((file) => readGithubFile(file)));
  return parseLifeContent({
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
}

export async function loadLifeContent(): Promise<LifeContent> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.content;
  try {
    const content =
      contentMode() === "fixture"
        ? await loadFixtureContent()
        : await loadGithubContent();
    cache = { content, expiresAt: now + CACHE_TTL_MS };
    return content;
  } catch (error) {
    cache = null;
    if (error instanceof LifeContentError) throw error;
    throw new LifeContentError("Life Architecture content could not be loaded.");
  }
}

export function clearLifeContentCache() {
  cache = null;
}
