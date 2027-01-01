import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeArchivePage() {
  return withLifePage(({ content }) => {
    const archived = content.initiatives.filter(
      (item) => item.status === "archived" || item.status === "completed",
    );
    return (
      <main>
        <p className={styles.kicker}>Archive</p>
        <h1 className={styles.title}>Completed and inactive work</h1>
        {content.archive.length === 0 && archived.length === 0 ? (
          <p className={styles.body}>Nothing archived yet.</p>
        ) : (
          <ul className={styles.list}>
            {content.archive.map((item) => (
              <li key={item.id} className={styles.row}>
                <p className={styles.rowTitle}>{item.title}</p>
                <p className={styles.muted}>{item.kind}</p>
              </li>
            ))}
            {archived.map((item) => (
              <li key={item.id} className={styles.row}>
                <p className={styles.rowTitle}>{item.title}</p>
                <p className={styles.muted}>{item.status}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    );
  });
}
