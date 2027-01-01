import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeOutcomesPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>2027</p>
      <h1 className={styles.title}>Annual outcomes</h1>
      {content.outcomes.map((outcome) => {
        const milestones = content.milestones.filter((item) =>
          outcome.milestoneIds.includes(item.id),
        );
        const projects = content.initiatives.filter((item) =>
          outcome.projectIds.includes(item.id),
        );
        return (
          <section key={outcome.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>{outcome.title}</h2>
            <p className={styles.body}>{outcome.description || "TBD"}</p>
            <p className={styles.muted}>
              Success: {outcome.successLooksLike || "TBD"}
            </p>
            <p className={styles.muted}>Status: {outcome.status || "TBD"}</p>
            <p className={styles.body}>
              Milestones:{" "}
              {milestones.length
                ? milestones.map((item) => item.title).join(", ")
                : "TBD"}
            </p>
            <p className={styles.body}>
              Projects:{" "}
              {projects.length
                ? projects.map((item) => item.title).join(", ")
                : "TBD"}
            </p>
          </section>
        );
      })}
    </main>
  ));
}
