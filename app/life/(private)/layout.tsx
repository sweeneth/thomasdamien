import type { ReactNode } from "react";
import { LifeNav } from "@/components/life/life-nav";
import { requireLifeSession } from "@/lib/life/auth";
import styles from "@/components/life/life.module.css";

export const dynamic = "force-dynamic";

export default async function PrivateLifeLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireLifeSession();
  return (
    <div className={styles.shell}>
      <div className={styles.wrap}>
        <LifeNav />
        {children}
      </div>
    </div>
  );
}
