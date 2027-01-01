import "server-only";
import { requireLifeSession } from "./auth";
import { loadLifeContent } from "./content-source";
import { readOverlay } from "./overlay-store";
import type { LifeContent, LifeOverlay } from "./schema";

export type LifePageData = {
  content: LifeContent;
  overlay: LifeOverlay;
};

export async function loadLifePage(): Promise<LifePageData> {
  await requireLifeSession();
  const [content, overlay] = await Promise.all([
    loadLifeContent(),
    readOverlay(),
  ]);
  return { content, overlay };
}

export function currentQuarter<T extends { id: string }>(
  quarters: T[],
  quarterId: string,
) {
  return quarters.find((quarter) => quarter.id === quarterId) ?? quarters[0];
}
