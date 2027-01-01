import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeRoadmapPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>Roadmap</p>
      <h1 className={styles.title}>Year at a glance</h1>
      {content.quarters.map((quarter) => {
        const milestones = content.milestones.filter((item) =>
          quarter.milestoneIds.includes(item.id),
        );
        const projects = content.initiatives.filter((item) =>
          quarter.projectIds.includes(item.id),
        );
        return (
          <section key={quarter.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>
              {quarter.id} · {quarter.theme}
            </h2>
            <p className={styles.body}>{quarter.focus || "TBD"}</p>
            <p className={styles.muted}>
              Milestones:{" "}
              {milestones.length
                ? milestones.map((item) => item.title).join(", ")
                : "TBD"}
            </p>
            <p className={styles.muted}>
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
