import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

const KINDS = ["project", "practice", "exploration"] as const;

export default async function LifeWorkPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>Work</p>
      <h1 className={styles.title}>Projects, practices, explorations</h1>
      {KINDS.map((kind) => {
        const items = content.initiatives.filter((item) => item.kind === kind);
        return (
          <section key={kind} className={styles.section}>
            <h2 className={styles.sectionTitle}>{kind}</h2>
            {items.length === 0 ? (
              <p className={styles.body}>None yet.</p>
            ) : (
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.id} className={styles.row}>
                    <p className={styles.rowTitle}>{item.title}</p>
                    <p className={styles.muted}>{item.status}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </main>
  ));
}
