# 2026-12-06 — CI/CD pipeline with GitHub Actions + Floci

**Phase:** Phase 5 — SDK integration & testing (jumped ahead from Phase 0, by choice)
**Goal for today:** Set up a CI pipeline that tests the Express app against Floci on every push.

## What I did
1. Installed the `senior-devops` skill (`npx claude-code-templates@latest --skill development/senior-devops`) into `.claude/skills/senior-devops/`. On review it's an empty template: the 3 scripts are identical and only print "Findings: 0", and the guides are placeholders ("Pattern 1", "Benefit 1"). Not malicious, but not useful. Recommended removing it.
2. Checked Floci's CI/CD support: CodePipeline (runs pipelines), CodeBuild (real builds in Docker), CodeDeploy (real deploys to Lambda and ECS only; the EC2 "Server" platform only stores settings). Chose **GitHub Actions + Floci** instead.
3. Added an S3 feature to the Express app (`PUT`/`GET /files/:key`) so the tests use AWS. Split the code into `app.ts` (`createApp`), `aws.ts` (S3 client) and `server.ts`.
4. Wrote integration tests (`node:test`, 3 tests) and added a type check with `tsc`. Both pass against local Floci, including from a clean `npm ci`.
5. Wrote `.github/workflows/ec2-hello-express.yml`: a Floci service container, Node 22, `npm ci`, type check, Floci health check, tests.

## Commands / code
```bash
npx claude-code-templates@latest --skill development/senior-devops
cd 06-projects/00-ec2-hello-express
npm install
npm run typecheck
source ../../.envrc.example && npm test
rm -rf node_modules && npm ci && npm run typecheck && npm test
```

## Errors & fixes
| Error | Cause | Fix |
|---|---|---|

## Floci vs AWS notes
- Floci in CI = no AWS account, no secrets, no cost and no leftover resources. But IAM isn't enforced by default, so tests can pass while the real IAM policy would deny the call. Real pipelines also run a smoke test against a staging account, using GitHub OIDC credentials (not long-lived access keys).
- GitHub Actions `services:` waits for the image's health check, so there's no need for a "sleep until Floci is ready" step.
- Services that run inside Floci (S3, SQS, DynamoDB…) work in a plain service container. Docker-backed ones (Lambda, EC2, CodeBuild, ECS) also need `/var/run/docker.sock` mounted, which GitHub service containers can't do. Those need `docker run` / Compose in a step, or Testcontainers.

## Key learnings
- Node 22.18+ runs `.ts` files directly (type stripping), but never type-checks. CI still needs `tsc --noEmit`.
- Making the app a function (`createApp(s3, bucket)`) lets tests start it on port 0 with their own bucket, so runs never collide.

## Next session
- Push the repo to GitHub to see the workflow run (needs a GitHub repo; not done yet).
- Then return to Phase 0: first S3/SQS/DynamoDB CLI calls.
