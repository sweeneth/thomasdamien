import styles from "@/components/life/life.module.css";

export function LifeLoginForm({
  error,
  nextPath,
}: {
  error?: string;
  nextPath?: string;
}) {
  const safeNext =
    nextPath && nextPath.startsWith("/life") && !nextPath.startsWith("/life/login")
      ? nextPath
      : "/life";

  return (
    <form className={styles.loginForm} action="/api/life/login" method="post">
      <h1>Private</h1>
      <input type="hidden" name="next" value={safeNext} />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
      />
      <button type="submit">Open</button>
      {error ? (
        <p className={styles.error} role="alert">
          That password is not correct.
        </p>
      ) : null}
    </form>
  );
}
