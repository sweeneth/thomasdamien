import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

const SHELVES = [
  "syllabus",
  "reading",
  "queue",
  "completed",
  "reference",
] as const;

export default async function LifeLearningPage() {
  return withLifePage(({ content }) => (
    <main>
      <p className={styles.kicker}>Learning</p>
      <h1 className={styles.title}>Programs and reading</h1>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Quarterly programs</h2>
        {content.programs.length === 0 ? (
          <p className={styles.body}>TBD</p>
        ) : (
          <ul className={styles.list}>
            {content.programs.map((program) => (
              <li key={program.id} className={styles.row}>
                <p className={styles.rowTitle}>{program.title}</p>
                <p className={styles.muted}>
                  {program.quarterId} · {program.weeks} weeks
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      {SHELVES.map((shelf) => {
        const books = content.books.filter((book) => book.shelf === shelf);
        return (
          <section key={shelf} className={styles.section}>
            <h2 className={styles.sectionTitle}>{shelf}</h2>
            {books.length === 0 ? (
              <p className={styles.body}>None yet.</p>
            ) : (
              <ul className={styles.list}>
                {books.map((book) => (
                  <li key={book.id} className={styles.row}>
                    <p className={styles.rowTitle}>{book.title}</p>
                    <p className={styles.muted}>{book.author}</p>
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
