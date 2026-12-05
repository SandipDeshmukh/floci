# Progress

**Current position:** Phase 0 — Getting Started / next: first S3/SQS/DynamoDB CLI calls (detours: EC2, CI pipeline)
**Last session:** 2026-12-06 — [journal/2026-12-06-github-actions-ci.md](journal/2026-12-06-github-actions-ci.md)

## Phase 0 — Getting Started
- [x] Lab repo scaffolded (folders, compose file, shared client config)
- [x] Floci running via Docker Compose
- [x] Env vars configured
- [ ] First S3/SQS/DynamoDB CLI calls
- [ ] Understand port 4566 and default account ID `000000000000`

## Phase 1 — Configuration
- [ ] Storage / persistence modes
- [ ] Environment variables
- [ ] Multi-container compose (`FLOCI_HOSTNAME`)
- [ ] Resetting state

## Phase 2 — Core services
- [ ] 1. IAM & STS
- [ ] 2. S3
- [ ] 3. DynamoDB
- [ ] 4. SQS
- [ ] 5. SNS

## Phase 3 — Compute & events
- [ ] 6. Lambda
- [ ] 7. API Gateway
- [ ] 8. EventBridge
- [ ] 9. Step Functions

## Phase 4 — Config, security, observability
- [ ] 10. SSM Parameter Store
- [ ] 11. Secrets Manager
- [ ] 12. KMS
- [ ] 13. CloudWatch Logs & Metrics

## Phase 5 — SDK integration & testing
- [ ] Reusable clients, error handling, retries
- [ ] Integration tests with Floci (Testcontainers)
- [ ] GitHub Actions against Floci

## Phase 6 — Infrastructure as Code
- [ ] CloudFormation
- [ ] Terraform / OpenTofu
- [ ] CDK

## Phase 7 — Projects
- [ ] Image upload pipeline (S3 → Lambda → DynamoDB)
- [ ] Order queue (API Gateway → SQS → Lambda)
- [ ] Scheduled jobs (EventBridge → Lambda)

## Roadmap deviations
- 2026-12-06: jumped ahead to Phase 5: GitHub Actions CI testing the Express app against a Floci service container (`.github/workflows/ec2-hello-express.yml`). Not ticked yet: still needs to run on GitHub.
- 2026-12-02: detour into EC2 + SSH (not in the roadmap) during Phase 0. Back to first S3/SQS/DynamoDB calls afterwards.
