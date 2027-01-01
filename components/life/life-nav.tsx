"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LIFE_NAV } from "@/lib/life/constants";
import styles from "./life.module.css";

export function LifeNav() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <Link href="/life" className={styles.brand}>
        Life Architecture
      </Link>
      <nav className={styles.nav} aria-label="Life Architecture">
        {LIFE_NAV.map((item) => {
          const current =
            item.href === "/life"
              ? pathname === "/life"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
      <form action="/api/life/logout" method="post">
        <button className={styles.logout} type="submit">
          Log out
        </button>
      </form>
    </header>
  );
}
