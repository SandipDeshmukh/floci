# 2026-09-28 — Getting Started

**Phase:** Phase 0 — Getting Started
**Goal for today:** Scaffold the lab, run Floci, configure env, make first CLI calls.

## What I did
1. Scaffolded the lab next to CLAUDE.md (folders, `docker-compose.yml`, `.gitignore`, `shared/aws.ts`, `PROGRESS.md`), `git init`, first commit (`09cc069`).
2. Started Floci with `docker compose up -d` — container `awsfloci-floci-1` healthy, floci 2.1.0 (native build) started in 0.215s on port 4566.
3. Health check `aws s3 ls` → empty output, exit 0.

## Commands / code
```bash
git init
docker compose up -d
docker compose ps
docker compose logs --tail 15 floci
source .envrc.example
aws s3 ls
```

## Errors & fixes
| Error | Cause | Fix |
|---|---|---|

## Floci vs AWS notes
- One endpoint (`:4566`) serves every service; real AWS uses per-service, per-region hostnames (e.g. `s3.us-east-1.amazonaws.com`). The SDK/CLI route by `AWS_ENDPOINT_URL` instead.
- Floci enables 100+ services by default (see the "Enabled services" log line).

## Key learnings
- Startup log says `Storage: memory  Path: /app/data` — the default storage mode is in-memory, so state is probably lost on restart even though `./data` is mounted. To verify in Phase 1 (Storage Modes).
- The `floci/` folder is the upstream Floci source clone (docs live in `floci/docs/`); it is git-ignored by the lab.

## Next session
-
