# Life Architecture: assessment and proposal

Step 1 of the Life Architecture spec. This document is the inspection and the recommended approach. It does not implement the dashboard. Charter v1.0 has not been provided yet, so no seed content is proposed here.

## 1. Current site

| Item | Finding |
|---|---|
| Framework | Next.js **16.3.8** App Router, React **19.2.8**, TypeScript, Tailwind CSS **v4** (`@tailwindcss/postcss`). Node on Vercel is **24.x**. |
| Routing | One App Router page: `app/page.tsx` (long-scroll homepage). Also `app/not-found.tsx`, `app/opengraph-image.tsx`, `app/twitter-image.tsx`. No `app/life`, no API routes, no `proxy.ts` / `middleware.ts`. |
| Build output | `next.config.ts` has no `output: "export"`. Production homepage is prerendered (`x-nextjs-prerender: 1`) and served by Vercel as a Next.js deployment (`type: LAMBDAS` on a prior production deploy). `/life` currently 404s. |
| Hosting | Confirmed on Vercel. Team **thomasdsweeney-9438's projects** (`thomasdsweeney-9438s-projects`, Pro). Project **thomasdamien** (`prj_Vfrfxi8pb1HRLnS1QI9uAXSswq4x`), GitHub `sweeneth/thomasdamien`. Domains: `thomasdamien.com` (apex), `www` → apex 308, `thomasdamien.vercel.app`. HTTPS + HSTS on the live site. Functions region `iad1`, Fluid compute on. |
| Env vars today | `RECAP_PASSWORD` and `RECAP_SESSION_SECRET` (production secrets). Comments say they were for `/notes/nov1-recap`. That route 404s on current production, and those names are absent from this repo. Treat them as leftovers, not as reusable Life Architecture auth. |
| Existing “private” page | `/private-f2xqcezuya` is a static file in `public/`. The browser downloads ciphertext and decrypts it with PBKDF2 + AES-GCM after a password form. `noindex` is set. Anyone can fetch the file. This is a client-side lock, and it is the pattern the spec rules out. |
| Repo visibility | **Public** on GitHub. Anything committed here is world-readable, including git history. |
| Deploy config | README: import as a Next.js project, `npm run build`, no env vars required for the public site. No `vercel.json`. Preview URLs use Vercel Authentication (`ssoProtection`: `all_except_custom_domains`). Project password protection is off. Custom domains are public. |
| Server capability | The project already runs as Next.js on Vercel, so Proxy, Route Handlers, and Server Components are available. The homepage can stay prerendered. `/life` needs request-time rendering and a private data store. Converting the whole site to a static export would block this. |

**Can the current stack do real auth as-is?** Yes, with additive Next.js server features. The public homepage does not need a rewrite. What it cannot do is keep Life Architecture content in this GitHub repo, or in `public/`, while the repo stays public.

## 2. Visual identity

The live site uses the **Logbook** kit. Tokens in code match `design-handoff/brand/`.

**Files**

- Tokens: `app/globals.css` (`:root` `--ts-*`, plus Tailwind `@theme inline`)
- Source kit: `design-handoff/brand/tokens.css`, `tokens.json`, `BRAND.md`
- Layout and components: `components/home/home.module.css`, `components/home/*`
- Fonts: `app/layout.tsx` via `next/font/google`

**Color tokens**

| CSS variable | Hex | Role |
|---|---|---|
| `--ts-ink` | `#14243A` | Chart Ink: text, marks |
| `--ts-sailcloth` | `#F4F1EA` | Page ground |
| `--ts-harbor-green` | `#2E5B4B` | Emphasis, hover, Life |
| `--ts-signal` | `#C8461B` | Rare accent, index numbers |
| `--ts-flag-gold` | `#E0A93B` | Flags only |
| `--ts-slate` | `#5A6270` | Secondary text, mono labels |
| `--ts-body-ink` | `#3A4556` | Long-form body |
| `--ts-rule` | `#D9D3C5` | Hairlines |
| `--ts-surface` | `#FFFFFF` | Surfaces |
| `--ts-on-ink` | `#A9B1BC` | Secondary text on dark sections |
| `--ts-hairline` | `#3A4A60` | Rules on dark sections |

Tailwind aliases: `ink`, `sailcloth`, `harbor`, `signal`, `slate`, `body`, `rule`, `surface`.

**Type**

- `--ts-font-display`: Newsreader (`--font-newsreader`), 400/500 + italic, optical size
- `--ts-font-body`: Instrument Sans (`--font-instrument`), 400/500/600
- `--ts-font-mono`: IBM Plex Mono (`--font-plex`), 400/500, uppercase, `0.12em` tracking
- Scale: `--ts-text-display` 64px, `h1` 48, `h2` 32, `h3` 24, `body-lg` 20, `body` 18, `small` 15, `label` 13

**Layout, motion, theme**

- Content wrap: max-width 1200px, `padding-inline: clamp(16px, 5vw, 48px)`
- Section rhythm: `padding-top: clamp(72px, 10vw, 120px)`
- Breakpoints in the homepage CSS: 720px and 380px; hero crop also shifts at 700px
- Language: 1px rules, numbered mono labels (`01 — About`), square corners, no drop shadows. Brand kit radius is 0 except 4px icons. Spacing scale in `tokens.json`: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Motion: smooth scroll, spine hover lift, hero birds/wolf (`lib/heroLife.js`, `styles/hero-stage.css`). `prefers-reduced-motion` disables nonessential motion.
- Theme: **light only** (`color-scheme: light`). Dark Ink is used for the hero and contact bands, not as a site-wide dark mode. `/life` should follow that unless Tom later asks for a dark theme.
- Copy lives in `lib/content.ts`; components do not hardcode homepage text. `/life` should keep the same split: UI components read structured records.

Reuse `SectionLabel`, wrap, type, and tokens. Do not add a second design system.

## 3. Recommendation

Keep the public site as it is. Add a private `/life` area rendered on the server after a real session check. Store the charter and plan as structured files **outside this public repo**. Store decisions (opportunity class, notes, reviews) in a private, exportable JSON document.

### 3.1 Auth

**Recommended:** a single-user password checked on the server, plus a signed `HttpOnly` session cookie.

Why this, and not the alternatives:

- **Vercel Deployment Protection / project password** covers a whole deployment. Custom domains are public today, and the homepage must stay public. Path-only protection is not what those settings do.
- **Clerk, Auth0, Better Auth** add accounts, vendors, and maintenance for one person.
- **The existing `/private-f2xqcezuya` page** ships the secret payload to every visitor. `/life` should not copy it.

**Mechanism**

1. Login form at `/life/login`, styled with Logbook tokens. Password posts to a Server Action or `POST /api/life/login`.
2. Server compares against `LIFE_PASSWORD_HASH` (scrypt or Argon2id). The plaintext password never lives in the repo or in client JS.
3. On success, set cookie `life_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, expiry on the order of 30 days. Payload is a signed expiry (and a session version), with no personal content. Sign with `LIFE_SESSION_SECRET`.
4. `proxy.ts` (Next.js 16 name for middleware) matches `/life/:path*` and `/api/life/:path*`. Missing or invalid cookie → redirect pages to `/life/login`, and return 401 for APIs. `/life/login` stays reachable.
5. Every `/life` page, Route Handler, and data loader **re-checks the session**. Proxy is the outer gate. Layouts alone are not enough, because they do not re-run on every client navigation.
6. `/life` metadata: `robots: { index: false, follow: false }` and `Cache-Control: private, no-store`. `noindex` is a secondary precaution only.
7. Logout clears the cookie. Revoke all sessions by rotating `LIFE_SESSION_SECRET`. Change the password by replacing `LIFE_PASSWORD_HASH` in Vercel. Rate-limit failed logins; do not log the password or review text.

HTTPS is already on in production.

**Env vars (new)**

| Name | Purpose |
|---|---|
| `LIFE_PASSWORD_HASH` | Password hash. Set in Vercel, never committed. |
| `LIFE_SESSION_SECRET` | Cookie signing key. Rotate to revoke sessions. |
| `BLOB_READ_WRITE_TOKEN` | Private Blob access, if the store is connected that way. Prefer the project’s OIDC/`BLOB_*` vars that Vercel injects when the store is connected. |

Do not reuse `RECAP_*` unless Tom confirms those secrets and wants one password for both. Prefer a dedicated Life Architecture password.

### 3.2 Where private content lives

**Do not put the charter, reviews, health notes, or opportunity decisions in `sweeneth/thomasdamien` while that repo is public.** Server auth would still hide `/life` on the website, and GitHub would still publish the files.

**Recommended content home:** a **private** GitHub repo (for example `sweeneth/life-architecture`) holding Markdown/YAML/JSON with stable IDs. Cursor and Grok Bot edit those files. The Next.js server reads them at request time (GitHub Contents API with a read token, or a private Blob snapshot published from that repo). The public site repo holds only UI, auth, and loaders.

**If Tom would rather keep one repo:** make `thomasdamien` private, then keep `content/life/` in this repo, still loaded only on the server, never imported by Client Components, never copied into `public/`.

**Fallback if the site repo must stay public and a second repo is unwanted:** keep plan files in the same private Blob store as decisions. Editing then goes through authenticated export/import or the Vercel dashboard, which is clumsier for Cursor.

Seed files wait for Charter v1.0. Until then, loaders can use empty fixtures with `TBD` fields. Do not invent metrics, completed work, or health figures.

### 3.3 Datastore for decisions

**Recommended:** one **private Vercel Blob** store, JSON documents keyed by stable IDs, for example:

- `life/state/opportunities.json` — classification, notes, pillar tags
- `life/state/reviews.json` — weekly / monthly / quarterly notes
- `life/state/reading.json` — queue position, notes, finished dates (optional overlay on the syllabus)

Why Blob: one user, small writes, export is “download the JSON”, no database to operate, private access is supported, and the files remain ordinary JSON if the store is replaced later.

Other options:

| Option | Fit |
|---|---|
| Neon Postgres | Durable and queryable; more setup than this dashboard needs. |
| Upstash Redis | Fine for sessions; weaker as the long-term archive of notes. |
| Global Config | Built for small config, not a growing ideas library. |
| `localStorage` | Spec forbids this as the only store for decisions. |
| Git commits for every swipe | Auditable, slow, and a poor fit for interactive review. |

Plan records (pillars, outcomes, projects) stay in the content files. The Blob overlay stores only what changes through the UI. Export both together.

Validate every read. Malformed files should fail closed with a clear server error, not a blank public page.

### 3.4 Content schema (outline)

Every record has a stable `id` (slug or `kind-shortname`). Cross-links use IDs. One project may list several `pillarIds`; it is stored once.

- **charter** — version, northStarYear (`2032-01`), motto, principles, nonPriorities, operatingRhythm
- **pillars[]** — `id`, title, vision, standard, outcomeIds, resourceIds, workspaceLinks
- **outcomes[]** — `id`, year, title, description, successLooksLike, status, milestoneIds, projectIds. Progress only when a real measure exists; otherwise omit.
- **quarters[]** — `id` (`2027-Q1` …), theme (`Foundation` / `Momentum` / `Experience` / `Consolidation`), focus, milestoneIds, projectIds
- **milestones[]** — `id`, title, quarterId, outcomeIds, status (`planned` / `in_progress` / `completed`), due (optional)
- **initiatives[]** — `id`, kind (`project` / `practice` / `exploration`), title, status (`idea` / `exploring` / `active` / `paused` / `completed` / `archived`), pillarIds, outcomeIds, notes
- **books[]** — `id`, title, author, shelf (`syllabus` / `reading` / `queue` / `completed` / `reference`), quarterId if syllabi, notes
- **programs[]** — quarterly 12-week education programs, distinct from the reading queue
- **opportunities[]** — `id`, title, kind (club, fellowship, travel, course, exercise, tool, link), sourceUrl, pillarIds, classification (`pursue` / `explore` / `someday` / `reference` / `pass` / unset), notes
- **reviews[]** — `id`, kind (`weekly` / `monthly` / `quarterly`), period, answers keyed to the spec prompts
- **archive[]** — pointers to completed initiatives, past charters, reflections. Status `archived` keeps the record.

A bookmark, tool, or reading list stays an opportunity or reference until Tom promotes it.

### 3.5 Routes under `/life`

| Path | View |
|---|---|
| `/life/login` | Login |
| `/life` | Overview: year/quarter, six outcomes, quarterly focus, few active projects, upcoming milestones, This Week, charter link |
| `/life/charter` | Full charter |
| `/life/north-star` | 2032 constitution |
| `/life/pillars` and `/life/pillars/[pillarId]` | Eight pillars |
| `/life/2027` | Six annual outcomes |
| `/life/roadmap` | Year at a glance; timeline and list |
| `/life/work` | Projects, practices, explorations |
| `/life/learning` | Programs, syllabus, queue, notes, reference library |
| `/life/opportunities` | Searchable library; optional swipe UI later |
| `/life/reviews` | Weekly, monthly, quarterly templates |
| `/life/archive` | Inactive work and past charters |
| `/api/life/*` | Session-checked reads/writes and export |

No Life Architecture link on the public homepage unless Tom asks. The route can stay unlisted.

### 3.6 Dependencies

Likely additions: `@vercel/blob`. Optional: a small password-hash helper using Node `crypto.scrypt` (no extra package). Skip Clerk, a CMS, and a component library.

### 3.7 What has to change in the stack

- Add `proxy.ts`, `/life` routes, login, and session helpers.
- Mark `/life` dynamic; keep `/` prerendered.
- Connect a private Blob store; add the env vars above.
- Decide the private content home (second private repo, or make this repo private).
- Leave `/private-f2xqcezuya` untouched in Phase 1 unless Tom wants that page retired.

## 4. Deploy plan

This Vercel team auto-deploys Git commits authored by team members. Agent-authored commits need a redeploy under Tom’s account.

1. Tom approves this proposal. No dashboard code until then.
2. Implementation lands as a PR. After merge, Tom redeploys production from the Vercel dashboard (or a CLI deploy under his login) if the merge commit did not deploy.
3. Before that production deploy: create the private Blob store, set `LIFE_PASSWORD_HASH` and `LIFE_SESSION_SECRET`, and connect the private content source. Preview deployments stay behind Vercel Authentication; still keep `/life` session checks on, because preview URLs are not the security boundary for the custom domain.
4. Smoke-test logged-out `/life` (redirect or 401, no charter text in HTML or JS), logged-in overview, and a persisted opportunity classification after reload.
5. This assessment PR is documentation only. It still needs Tom’s redeploy if he wants the markdown on the live site; the live site does not serve `docs/`.

## 5. Phase 3: bookmark import

`uploads/tom-bookmarks-for-life-plan.md` (sample gathered 1 Jan 2027) is a categorized reading of X bookmarks: title, summary, post URL, optional article URL, and a themes paragraph per section.

Import path:

1. Parse each bullet into an **opportunity** (or a **reference** book/course), with a stable `id` derived from the X status ID or canonical URL.
2. Map the sample’s eight headings onto pillars where the fit is clear (Mind & Learning → Mind & Creation; Community → Home & Community or Love & Family; Adventure → Adventure & Mastery; Faith → Faith & Character; Career → Freedom & Career; Home & Habits → Home & Community; Health → Body & Vitality). Leave ambiguous items unassigned.
3. Default classification to unset or `explore`. Do not mark Pursue, and do not create projects, practices, or syllabus entries from a bookmark.
4. Keep the source URL, a short note from the summary, and `importedFrom: x-bookmarks-2026`.
5. Persist later classifications and notes in the Blob overlay so a swipe or list decision survives devices.
6. Treat health posts as unverified claims in the note text. They are reference material until Tom decides otherwise.

Curriculum stays separate: a bookmarked reading list is a reference until Tom assigns it to a quarter.

## 6. Suggested build order after approval

1. Private content home + empty schema + session gate on `/life`.
2. Load Charter v1.0 when Tom provides it; Overview, North Star, pillars, outcomes.
3. Roadmap, work types, learning, reviews.
4. Bookmark import, classification, optional swipe UI.
5. Export/backup notes, tests for logged-out denial and persistence, maintenance guide.

## 7. Decisions for Tom

1. Approve server password + cookie auth for `/life`.
2. Choose the content home: **private second repo (recommended while this repo is public)**, or make `thomasdamien` private.
3. Approve private Vercel Blob for decisions and review notes.
4. Provide Charter v1.0 before seed content is written.
5. Say whether `/life` should stay unlisted on the public homepage.
