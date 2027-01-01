import Link from "next/link";
import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifePillarsPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>Pillars</p>
      <h1 className={styles.title}>Eight life pillars</h1>
      <ul className={styles.list}>
        {content.pillars.map((pillar) => (
          <li key={pillar.id} className={styles.row}>
            <Link href={`/life/pillars/${pillar.id}`} className={styles.rowTitle}>
              {pillar.title}
            </Link>
            <p className={styles.muted}>{pillar.standard || "TBD"}</p>
          </li>
        ))}
      </ul>
    </main>
  ));
}
