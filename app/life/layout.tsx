import type { Metadata } from "next";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private",
  description: "Private",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/life",
  },
  openGraph: {
    title: "Private",
    description: "Private",
  },
  twitter: {
    title: "Private",
    description: "Private",
  },
};

export default function LifeLayout({ children }: { children: ReactNode }) {
  return children;
}
