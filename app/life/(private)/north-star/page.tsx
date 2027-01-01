import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeNorthStarPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>North Star</p>
      <h1 className={styles.title}>{content.northStar.year}</h1>
      {content.northStar.sections.map((section) => (
        <section key={section.id} className={styles.section}>
          <h2 className={styles.sectionTitle}>{section.title}</h2>
          <p className={styles.body}>{section.body || "TBD"}</p>
        </section>
      ))}
    </main>
  ));
}
