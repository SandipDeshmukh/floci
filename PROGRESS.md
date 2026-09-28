# Progress

**Current position:** Phase 0 — Getting Started / lab scaffolded, Floci not yet started
**Last session:** 2026-09-28 — [journal/2026-09-28-getting-started.md](journal/2026-09-28-getting-started.md)

## Phase 0 — Getting Started
- [x] Lab repo scaffolded (folders, compose file, shared client config)
- [ ] Floci running via Docker Compose
- [ ] Env vars configured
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
- (none yet)
