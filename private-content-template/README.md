# Life Architecture content skeleton

This folder is a **template only**. It is not loaded by the public website build. Copy it into a **private** GitHub repository, suggested name `sweeneth/life-architecture`.

Do not commit these files to the public `thomasdamien` repo as live content. The titles below come from the Life Architecture spec. Every other field is `TBD` or empty until Charter v1.0 is provided.

## File layout

All records live under `content/`:

| File | Records |
|---|---|
| `overview.json` | Dashboard header, current year and quarter, This Week |
| `charter.json` | Charter metadata |
| `north-star.json` | 2032 sections |
| `pillars.json` | Eight pillars |
| `outcomes.json` | Annual outcomes |
| `quarters.json` | Quarterly themes |
| `milestones.json` | Dated or quarterly milestones |
| `initiatives.json` | Projects, practices, explorations |
| `books.json` | Syllabus, queue, reading, completed, reference |
| `programs.json` | Quarterly education programs |
| `opportunities.json` | Ideas library seed records |
| `reviews.json` | Review prompt templates |
| `archive.json` | Archived pointers |

## Stable IDs

Every record has an `id`. Cross-links use those IDs (`pillarIds`, `outcomeIds`, `projectIds`, `milestoneIds`, `quarterId`). Keep an ID stable after you create it. To update one record, edit that object in its file. Do not rename IDs to change a title.

Example: mark a milestone complete by setting `"status": "completed"` on the object whose `id` matches.

## How the site reads this repo

The public site uses a read-only GitHub token:

- `LIFE_CONTENT_GITHUB_TOKEN`
- `LIFE_CONTENT_GITHUB_REPO` (for example `sweeneth/life-architecture`)
- `LIFE_CONTENT_GITHUB_REF` (usually `main`)
- `LIFE_CONTENT_GITHUB_PATH` (usually `content`)

Opportunity classifications and review notes are **not** stored here. Those decisions live in the private Blob overlay.
