import Link from "next/link";
import styles from "@/components/life/life.module.css";

export default function LifeNotFound() {
  return (
    <main className={styles.loginMain}>
      <div className={styles.loginForm}>
        <h1>This page isn&apos;t here.</h1>
        <p className={styles.body}>That Life Architecture record was not found.</p>
        <p>
          <Link href="/life">Back to overview</Link>
        </p>
      </div>
    </main>
  );
}
