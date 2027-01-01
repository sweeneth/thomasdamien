import styles from "./life.module.css";

export function LifeError() {
  return (
    <main className={styles.wrap}>
      <p className={styles.kicker}>Life Architecture</p>
      <h1 className={styles.title}>This page could not be loaded.</h1>
      <p className={styles.body}>
        The private content source is unavailable or failed validation.
      </p>
    </main>
  );
}
