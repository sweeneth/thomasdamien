import Link from "next/link";
import styles from "@/components/life/life.module.css";
import { currentQuarter } from "@/lib/life/load";
import { withLifePage } from "@/lib/life/page";

export default async function LifeOverviewPage() {
  return withLifePage(({ content }) => {
    const quarter = currentQuarter(content.quarters, content.overview.quarterId);
    const active = content.initiatives
      .filter((item) => item.status === "active")
      .slice(0, 5);
    const milestones = content.milestones
      .filter((item) => item.status !== "completed")
      .slice(0, 5);

    return (
      <main>
        <p className={styles.kicker}>{content.overview.kicker}</p>
        <h1 className={styles.title}>{content.overview.title}</h1>
        <p className={styles.motto}>{content.overview.motto}</p>
        <p className={styles.meta}>
          {content.overview.year}
          {quarter ? ` · ${quarter.id} · ${quarter.theme}` : ""}
        </p>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Annual outcomes</h2>
          <ul className={styles.list}>
            {content.outcomes.map((outcome) => (
              <li key={outcome.id} className={styles.row}>
                <p className={styles.rowTitle}>{outcome.title}</p>
                <p className={styles.muted}>{outcome.status || "TBD"}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Quarterly focus</h2>
          <p className={styles.body}>{quarter?.focus || "TBD"}</p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Active projects</h2>
          {active.length === 0 ? (
            <p className={styles.body}>None marked active.</p>
          ) : (
            <ul className={styles.list}>
              {active.map((item) => (
                <li key={item.id} className={styles.row}>
                  <p className={styles.rowTitle}>{item.title}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Upcoming milestones</h2>
          {milestones.length === 0 ? (
            <p className={styles.body}>TBD</p>
          ) : (
            <ul className={styles.list}>
              {milestones.map((item) => (
                <li key={item.id} className={styles.row}>
                  <p className={styles.rowTitle}>{item.title}</p>
                  <p className={styles.muted}>{item.status}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>This week</h2>
          <p className={styles.body}>{content.overview.thisWeek || "TBD"}</p>
        </section>

        <p className={styles.section}>
          <Link href="/life/charter">Read the charter</Link>
        </p>
      </main>
    );
  });
}
