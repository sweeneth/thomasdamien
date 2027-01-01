import type { ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { LifeError } from "@/components/life/life-error";
import { loadLifePage, type LifePageData } from "@/lib/life/load";

export async function withLifePage(
  render: (data: LifePageData) => ReactNode,
) {
  try {
    const data = await loadLifePage();
    return render(data);
  } catch (error) {
    unstable_rethrow(error);
    return <LifeError />;
  }
}
