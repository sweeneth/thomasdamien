import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeCharterPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>Charter</p>
      <h1 className={styles.title}>Life Architecture Charter</h1>
      <p className={styles.meta}>
        Version {content.charter.version} · North Star {content.charter.northStarYear}
      </p>
      <p className={styles.motto}>{content.charter.motto}</p>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Principles</h2>
        {content.charter.principles.length === 0 ? (
          <p className={styles.body}>TBD</p>
        ) : (
          <ul className={styles.list}>
            {content.charter.principles.map((item) => (
              <li key={item} className={styles.row}>
                <p className={styles.body}>{item}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Non-priorities</h2>
        {content.charter.nonPriorities.length === 0 ? (
          <p className={styles.body}>TBD</p>
        ) : (
          <ul className={styles.list}>
            {content.charter.nonPriorities.map((item) => (
              <li key={item} className={styles.row}>
                <p className={styles.body}>{item}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Operating rhythm</h2>
        <p className={styles.body}>{content.charter.operatingRhythm || "TBD"}</p>
      </section>
    </main>
  ));
}
