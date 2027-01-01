export const LIFE_COOKIE = "life_session";
export const LIFE_SESSION_VERSION = 1;
export const LIFE_SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;
export const LIFE_LOGIN_PATH = "/life/login";
export const LIFE_HOME_PATH = "/life";

export const LIFE_CONTENT_FILES = [
  "overview.json",
  "charter.json",
  "north-star.json",
  "pillars.json",
  "outcomes.json",
  "quarters.json",
  "milestones.json",
  "initiatives.json",
  "books.json",
  "programs.json",
  "opportunities.json",
  "reviews.json",
  "archive.json",
] as const;

export type LifeContentFile = (typeof LIFE_CONTENT_FILES)[number];

export const LIFE_NAV = [
  { href: "/life", label: "Overview" },
  { href: "/life/charter", label: "Charter" },
  { href: "/life/north-star", label: "North Star" },
  { href: "/life/pillars", label: "Pillars" },
  { href: "/life/2027", label: "2027" },
  { href: "/life/roadmap", label: "Roadmap" },
  { href: "/life/work", label: "Work" },
  { href: "/life/learning", label: "Learning" },
  { href: "/life/opportunities", label: "Opportunities" },
  { href: "/life/reviews", label: "Reviews" },
  { href: "/life/archive", label: "Archive" },
] as const;
