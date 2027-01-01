import { LifeLoginForm } from "./login-form";
import styles from "@/components/life/life.module.css";

export default async function LifeLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className={styles.loginMain}>
      <LifeLoginForm error={params.error} nextPath={params.next} />
    </main>
  );
}
