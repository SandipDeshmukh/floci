# CLAUDE.md — AWS Learning Lab with Floci

This repository is my personal lab for learning AWS using **Floci**, a free, open-source local AWS emulator.
Everything I practice gets recorded here. Claude's job is to guide me step by step, keep the records up to date,
and keep the learning flow in the same order as the Floci documentation.

---

## 1. Goals

- Learn AWS services hands-on without a real AWS account or bill.
- Record every command, code snippet, error, and fix I work through.
- Follow the Floci documentation flow: **Getting Started → Configuration → Services → SDK Integration → Testing/CI → Projects**.
- Build a personal reference I can revisit later (and eventually deploy to real AWS).

## 2. About me (for tone and examples)

- Senior full-stack engineer: Node.js, TypeScript, React, Next.js, Express.
- Prefer code examples in **TypeScript with AWS SDK for JavaScript v3**; AWS CLI v2 for quick commands.
- Skip beginner JS/TS explanations. Do explain AWS concepts (IAM, ARNs, consistency, event models) properly.

---

## 3. Environment

### Floci container

```yaml
# docker-compose.yml
services:
  floci:
    image: floci/floci:latest   # hectorvent/floci is the old, unmaintained image
    ports:
      - "4566:4566"
    volumes:
      - ./data:/app/data
      - /var/run/docker.sock:/var/run/docker.sock   # needed for Lambda and other container-backed services
```

### Shell environment

```bash
export AWS_ENDPOINT_URL=http://localhost:4566
export AWS_DEFAULT_REGION=us-east-1
export AWS_ACCESS_KEY_ID=test
export AWS_SECRET_ACCESS_KEY=test
```

### SDK client pattern (use this everywhere)

```ts
// shared/aws.ts
export const awsConfig = {
  region: process.env.AWS_DEFAULT_REGION ?? "us-east-1",
  endpoint: process.env.AWS_ENDPOINT_URL ?? "http://localhost:4566",
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
};
// S3 only: add forcePathStyle: true
```

### Common commands

| Task | Command |
|---|---|
| Start Floci | `docker compose up -d` |
| Stop Floci | `docker compose down` |
| Logs | `docker compose logs -f floci` |
| Reset state | `docker compose down && rm -rf ./data` |
| Health check | `aws s3 ls` (should return without error) |

---

## 4. Repository structure

Folders are numbered to match the documentation flow. Do not reorder them.

```
aws-floci-lab/
├── CLAUDE.md                  # this file
├── PROGRESS.md                # roadmap checklist + current position
├── docker-compose.yml
├── shared/                    # aws.ts client config, helpers
├── journal/                   # one file per practice session
│   └── YYYY-MM-DD-<topic>.md
├── 00-getting-started/        # install, first commands, env setup
├── 01-configuration/          # storage modes, ports, env vars, docker compose, hostname
├── 02-services/
│   ├── 01-s3/
│   ├── 02-dynamodb/
│   ├── 03-sqs/
│   ├── ...                    # one folder per service, in roadmap order
├── 03-sdk-integration/        # Node.js SDK v3 patterns, error handling, retries
├── 04-testing-ci/             # Testcontainers, GitHub Actions against Floci
├── 05-iac/                    # CloudFormation, Terraform/OpenTofu, CDK against Floci
├── 06-projects/               # multi-service mini projects
└── cheatsheets/               # condensed CLI + SDK references per service
```

Each service folder contains:

```
02-services/01-s3/
├── README.md        # notes (use the Service Notes template below)
├── cli.sh           # every CLI command I ran, commented
├── src/             # TypeScript practice code
└── exercises.md     # tasks + my solutions
```

---

## 5. Learning roadmap

Mirror this list in `PROGRESS.md` as checkboxes. Before starting a service, confirm on the Floci docs that it is
supported and note any limitations (some services are full emulation, some are management-plane or stub only).

**Phase 0 — Getting Started**
- Run Floci, configure env, first CLI calls, understand port 4566 and the default account ID `000000000000`.

**Phase 1 — Configuration**
- Storage/persistence modes, environment variables, multi-container compose (`FLOCI_HOSTNAME`), resetting state.

**Phase 2 — Core services**
1. IAM & STS (users, roles, policies, ARNs — concepts first)
2. S3
3. DynamoDB
4. SQS
5. SNS

**Phase 3 — Compute & events**
6. Lambda
7. API Gateway
8. EventBridge
9. Step Functions

**Phase 4 — Config, security, observability**
10. SSM Parameter Store
11. Secrets Manager
12. KMS
13. CloudWatch Logs & Metrics

**Phase 5 — SDK integration & testing**
- Reusable clients, error handling, integration tests with Floci in CI.

**Phase 6 — Infrastructure as Code**
- CloudFormation, Terraform/OpenTofu, CDK targeting Floci.

**Phase 7 — Projects**
- e.g. image upload pipeline (S3 → Lambda → DynamoDB), order queue (API Gateway → SQS → Lambda), scheduled jobs (EventBridge → Lambda).

---

## 6. Recording rules (Claude must follow these)

1. **Every session gets a journal entry** in `journal/YYYY-MM-DD-<topic>.md` using the Session Log template.
   Create it at the start of the session and update it as we go, not only at the end.
2. **Every command I run** goes into the service's `cli.sh` with a one-line comment explaining it.
3. **Every error** is recorded in the journal with: the exact message, the cause, and the fix.
4. **Floci vs real AWS differences** go in the service README under "Floci vs AWS". Always point these out when relevant.
5. **Update `PROGRESS.md`** at the end of each session: tick completed items and set "Current position".
6. When a service is finished, write a condensed `cheatsheets/<service>.md`.
7. Never delete past journal entries or notes. Corrections are added as new lines marked `**Update (date):**`.

## 7. How Claude should teach

- Start each session by reading `PROGRESS.md` and the latest journal entry, then tell me where we left off.
- Follow the roadmap order. If I jump ahead, note it in `PROGRESS.md` and continue from my choice.
- For each service: **concept → CLI → SDK code → exercise → recap**.
- Give me exercises to try myself before showing solutions.
- Explain the *real AWS* behavior too (pricing, limits, IAM permissions), since Floci does not enforce all of them.
- Keep code small and runnable. Run it against Floci and confirm it works before recording it as done.

## 8. Safety rules

- Never use real AWS credentials in this repo. Credentials are always `test` / `test`.
- Every client must have the `endpoint` override set to Floci. If code would hit real AWS, stop and warn me.
- Do not commit the `./data` folder (add it to `.gitignore`).

---

## 9. Templates

### Session Log — `journal/YYYY-MM-DD-<topic>.md`

```markdown
# <Date> — <Service / Topic>

**Phase:** <e.g. Phase 2 — Core services>
**Goal for today:**

## What I did
1.

## Commands / code
```bash
```

## Errors & fixes
| Error | Cause | Fix |
|---|---|---|

## Floci vs AWS notes
-

## Key learnings
-

## Next session
-
```

### Service Notes — `02-services/<nn>-<service>/README.md`

```markdown
# <Service>

## What it is
## Core concepts
## Floci support & limitations
## CLI essentials
## SDK (TypeScript) essentials
## Floci vs AWS
## Real-world use cases
## Exercises completed
- [ ]
## References
- Floci docs:
- AWS docs:
```

### PROGRESS.md

```markdown
# Progress

**Current position:** <phase / service / step>
**Last session:** <date> — <link to journal>

## Phase 0 — Getting Started
- [ ] Floci running via Docker Compose
- [ ] Env vars configured
- [ ] First S3/SQS/DynamoDB CLI calls

## Phase 1 — Configuration
- [ ] ...
```
