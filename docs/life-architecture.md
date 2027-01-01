# Life Architecture: setup and maintenance

Phase 1 foundation for the private `/life` dashboard. Charter v1.0 is not loaded yet. This public repo contains no personal plan records.

## What is in this repo

- `proxy.ts` gates `/life` and `/api/life`
- Server password check against `LIFE_PASSWORD_HASH`
- Signed `life_session` cookie (`HttpOnly`, `Secure` in production, `SameSite=Lax`)
- Route shells under `/life`
- Content loader for a private GitHub repo
- Private Blob overlay for opportunity classifications and review notes
- Fake fixtures in `test/fixtures/life-content/`
- Titles-only skeleton in `private-content-template/` (not used by the build)

## Environment variables

Set these on the Vercel project. Do not commit values.

| Name | Purpose |
|---|---|
| `LIFE_PASSWORD_HASH` | scrypt hash of the Life Architecture password |
| `LIFE_SESSION_SECRET` | Random string, at least 16 characters, used to sign the session cookie |
| `LIFE_CONTENT_GITHUB_TOKEN` | Read-only token for the private content repo |
| `LIFE_CONTENT_GITHUB_REPO` | `owner/name`, suggested `sweeneth/life-architecture` |
| `LIFE_CONTENT_GITHUB_REF` | Branch or tag, usually `main` |
| `LIFE_CONTENT_GITHUB_PATH` | Folder inside that repo, usually `content` |
| `BLOB_READ_WRITE_TOKEN` | Injected when the private Blob store is connected |
| `LIFE_CONTENT_MODE` | Optional. `fixture` for local fake data, `github` for the private repo |
| `LIFE_BLOB_MODE` | Optional. `memory` for local/tests |
| `LIFE_BLOB_MEMORY_PATH` | Optional. File path for the local memory overlay |

Local development without GitHub or Blob falls back to the fixture and an in-memory overlay. Production fails closed if content or storage is missing.

## Generate the password hash

```bash
npm run life:hash-password
```

The script prompts for the password, does not print the plaintext, and writes only the scrypt hash. Put that hash in `LIFE_PASSWORD_HASH`.

Generate a session secret with:

```bash
openssl rand -base64 32
```

Put it in `LIFE_SESSION_SECRET`. Rotating this value logs out every session.

## Create the private content repo

This agent could not create GitHub repositories. Tom needs to:

1. Create a **private** repo, suggested name `sweeneth/life-architecture`.
2. Copy `private-content-template/content/` into that repo as `content/`.
3. Copy `private-content-template/README.md` if useful.
4. Leave unspecified fields as `TBD` or empty until Charter v1.0 is available.
5. Do not invent metrics, commitments, or completed items.

## Create a GitHub read token

1. GitHub → Settings → Developer settings → Fine-grained personal access tokens.
2. Limit the token to the private content repo.
3. Grant **Contents: Read-only**.
4. Save the token as `LIFE_CONTENT_GITHUB_TOKEN` on Vercel.

## Create the Blob store

1. In the Vercel project, create a Blob store with **private** access.
2. Connect it to `thomasdamien` for Production, Preview, and Development.
3. Confirm `BLOB_READ_WRITE_TOKEN` (or the store OIDC vars) is present.
4. Opportunity classifications and review notes write to `life/state/overlay.json`.

## Go live

1. Merge is Tom's decision. This work should stay unmerged until he is ready.
2. Set the env vars above. This agent does not set them.
3. Agent-authored commits on this Vercel team do not auto-deploy. After merge, redeploy production under Tom's Vercel account.
4. Open `/life`. Logged-out visitors should be redirected to `/life/login`.
5. Confirm `/life` HTML for a logged-out request contains no plan text.
6. Log in, open each nav item, save an opportunity classification, reload, then download `/api/life/export`.

`/life` stays unlisted. There is no homepage link.

## Maintenance

Plan records live in the private content repo. Edit the object with the matching stable `id`. Example: set a milestone `status` to `completed`.

The public site caches GitHub reads for about 60 seconds.

Decisions made in the UI (classifications, notes, review answers) live in Blob, not in Git.

To revoke access: change `LIFE_PASSWORD_HASH`, or rotate `LIFE_SESSION_SECRET`.

To back up: while logged in, download `/api/life/export`. That JSON includes content plus the overlay.

Do not put charter text, review notes, or opportunity decisions in this public repository, in `public/`, or in client components.
