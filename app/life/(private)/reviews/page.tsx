import styles from "@/components/life/life.module.css";
import { withLifePage } from "@/lib/life/page";

export default async function LifeReviewsPage() {
  return withLifePage(({ content, overlay }) => (
    <main>
      <p className={styles.kicker}>Reviews</p>
      <h1 className={styles.title}>Weekly, monthly, quarterly</h1>
      {content.reviews.map((review) => {
        const saved = overlay.reviews[review.id];
        return (
          <section key={review.id} className={styles.section}>
            <h2 className={styles.sectionTitle}>{review.kind}</h2>
            <form action="/api/life/reviews" method="post">
              <input type="hidden" name="id" value={review.id} />
              {review.prompts.map((prompt) => (
                <label key={prompt} className={styles.field}>
                  {prompt}
                  <textarea
                    name={prompt}
                    defaultValue={saved?.answers[prompt] ?? ""}
                    rows={3}
                  />
                </label>
              ))}
              <button className={styles.button} type="submit">
                Save
              </button>
            </form>
          </section>
        );
      })}
    </main>
  ));
}
