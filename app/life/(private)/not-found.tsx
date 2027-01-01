import Link from "next/link";
import styles from "@/components/life/life.module.css";

export default function PrivateLifeNotFound() {
  return (
    <main>
      <p className={styles.kicker}>Not found</p>
      <h1 className={styles.title}>This page isn&apos;t here.</h1>
      <p className={styles.body}>That Life Architecture record was not found.</p>
      <p className={styles.section}>
        <Link href="/life">Back to overview</Link>
      </p>
    </main>
  );
}
