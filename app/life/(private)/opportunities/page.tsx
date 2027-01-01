import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

const CLASSES = ["pursue", "explore", "someday", "reference", "pass"] as const;

export default async function LifeOpportunitiesPage() {
  return withLifePage(({ content, overlay }) => (
    <main>
      <p className={styles.kicker}>Opportunities</p>
      <h1 className={styles.title}>Ideas library</h1>
      {content.opportunities.length === 0 ? (
        <p className={styles.body}>No opportunities loaded yet.</p>
      ) : (
        content.opportunities.map((item) => {
          const saved = overlay.opportunities[item.id];
          const classification = saved?.classification ?? item.classification;
          const notes = saved?.notes ?? item.notes;
          return (
            <section key={item.id} className={styles.section}>
              <h2 className={styles.sectionTitle}>{item.title}</h2>
              <p className={styles.muted}>
                {item.kind}
                {item.sourceUrl ? ` · ${item.sourceUrl}` : ""}
              </p>
              <form action="/api/life/opportunities" method="post">
                <input type="hidden" name="id" value={item.id} />
                <label className={styles.field}>
                  Classification
                  <select
                    name="classification"
                    defaultValue={classification ?? ""}
                  >
                    <option value="">Unset</option>
                    {CLASSES.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.field}>
                  Notes
                  <textarea name="notes" defaultValue={notes} rows={3} />
                </label>
                <button className={styles.button} type="submit">
                  Save
                </button>
              </form>
            </section>
          );
        })
      )}
    </main>
  ));
}
