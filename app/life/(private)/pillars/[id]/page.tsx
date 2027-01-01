import { notFound } from "next/navigation";
import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifePillarPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return withLifePage(({ content }) => {
    const pillar = content.pillars.find((item) => item.id === id);
    if (!pillar) notFound();
    const outcomes = content.outcomes.filter((item) =>
      pillar.outcomeIds.includes(item.id),
    );
    const initiatives = content.initiatives.filter((item) =>
      item.pillarIds.includes(pillar.id),
    );
    const milestones = content.milestones.filter((item) =>
      item.outcomeIds.some((outcomeId) => pillar.outcomeIds.includes(outcomeId)),
    );

    return (
      <main>
        <p className={styles.kicker}>Pillar</p>
        <h1 className={styles.title}>{pillar.title}</h1>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Vision</h2>
          <p className={styles.body}>{pillar.vision || "TBD"}</p>
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Standard</h2>
          <p className={styles.body}>{pillar.standard || "TBD"}</p>
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Annual outcomes</h2>
          {outcomes.length === 0 ? (
            <p className={styles.body}>TBD</p>
          ) : (
            <ul className={styles.list}>
              {outcomes.map((outcome) => (
                <li key={outcome.id} className={styles.row}>
                  <p className={styles.rowTitle}>{outcome.title}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Projects and milestones</h2>
          {initiatives.length === 0 && milestones.length === 0 ? (
            <p className={styles.body}>TBD</p>
          ) : (
            <ul className={styles.list}>
              {initiatives.map((item) => (
                <li key={item.id} className={styles.row}>
                  <p className={styles.rowTitle}>{item.title}</p>
                  <p className={styles.muted}>
                    {item.kind} · {item.status}
                  </p>
                </li>
              ))}
              {milestones.map((item) => (
                <li key={item.id} className={styles.row}>
                  <p className={styles.rowTitle}>{item.title}</p>
                  <p className={styles.muted}>{item.status}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    );
  });
}
