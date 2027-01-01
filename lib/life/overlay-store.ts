import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { BlobNotFoundError, get, put } from "@vercel/blob";
import {
  emptyOverlay,
  parseOverlay,
  type LifeOverlay,
} from "./schema";

const OVERLAY_PATH = "life/state/overlay.json";

function memoryPath() {
  return (
    process.env.LIFE_BLOB_MEMORY_PATH ||
    join(tmpdir(), "life-overlay-memory.json")
  );
}

async function readMemoryOverlay(): Promise<LifeOverlay> {
  try {
    const raw = await readFile(/* turbopackIgnore: true */ memoryPath(), "utf8");
    return parseOverlay(JSON.parse(raw) as unknown);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return emptyOverlay();
    }
    throw error;
  }
}

async function writeMemoryOverlay(overlay: LifeOverlay) {
  const path = memoryPath();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ path, JSON.stringify(overlay, null, 2), "utf8");
}

export class LifeStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LifeStoreError";
  }
}

function blobMode(): "memory" | "blob" {
  if (process.env.LIFE_BLOB_MODE === "memory") return "memory";
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    return "blob";
  }
  if (process.env.NODE_ENV !== "production") return "memory";
  throw new LifeStoreError("Life Architecture storage is not configured.");
}

async function readBlobJson(): Promise<unknown | null> {
  try {
    const result = await get(OVERLAY_PATH, {
      access: "private",
      useCache: false,
    });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    if (!text) return null;
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

async function writeBlobJson(value: LifeOverlay) {
  await put(OVERLAY_PATH, JSON.stringify(value, null, 2), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });
}

export async function readOverlay(): Promise<LifeOverlay> {
  try {
    if (blobMode() === "memory") {
      return await readMemoryOverlay();
    }
    const raw = await readBlobJson();
    if (raw == null) return emptyOverlay();
    return parseOverlay(raw);
  } catch (error) {
    if (error instanceof LifeStoreError) throw error;
    throw new LifeStoreError("Life Architecture storage could not be read.");
  }
}

export async function writeOverlay(overlay: LifeOverlay): Promise<LifeOverlay> {
  const parsed = parseOverlay(overlay);
  try {
    if (blobMode() === "memory") {
      await writeMemoryOverlay(parsed);
      return parsed;
    }
    await writeBlobJson(parsed);
    return parsed;
  } catch (error) {
    if (error instanceof LifeStoreError) throw error;
    throw new LifeStoreError("Life Architecture storage could not be written.");
  }
}

export async function clearMemoryOverlay() {
  await writeMemoryOverlay(emptyOverlay());
}
