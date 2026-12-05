# EC2 Express hello-world (detour, 2026-12-02)

A minimal Express app deployed **manually** to a Floci EC2 instance with `scp` + `ssh`.
Not part of the roadmap. It was added during Phase 0 while exploring EC2.

## Files
- `src/app.ts`: `createApp(s3, bucket)` with `GET /`, `GET /health`, `PUT /files/:key` and `GET /files/:key` (stores text in S3).
- `src/aws.ts`: an S3 client for Floci (`test`/`test`, path-style). Refuses to start if `AWS_ENDPOINT_URL` isn't local.
- `src/server.ts`: starts the app on `PORT` (default 3000) with `BUCKET` (default `hello-express-files`). Node 22.18+ runs the `.ts` files directly, so there's no build step.
- `test/app.test.ts`: integration tests with `node:test`. Each run creates its own bucket in Floci, tests through real HTTP, then deletes the bucket.
- `cli.sh`: every command, in order.

**Update (2026-12-06):** added the S3 routes, the tests and the CI pipeline below. The copy on EC2 instance `i-f291c7a7d835e5cb1` is still the old version with only `/` and `/health`.

## CI pipeline (GitHub Actions + Floci)
Workflow: `.github/workflows/ec2-hello-express.yml`. It runs on pushes to `main` and on pull requests that touch this folder, and can also be started manually.

```
push ─► GitHub runner (ubuntu) ─┬─ service container: floci/floci:latest on :4566 (waits for its health check)
                                └─ job: checkout → Node 22 → npm ci → typecheck → curl Floci health → npm test
                                                                                              │
                                                              tests ─► S3 API on localhost:4566 (Floci)
```

Run the same thing locally:
```bash
source ../../.envrc.example && npm ci && npm run typecheck && npm test
```

## How the traffic reaches the app
```
Mac ──curl──► localhost:30002 ──socat sidecar──► instance container :3000 ──► Express
Mac ──curl──► 172.31.32.15:3000 (instance IP, also works with this Docker setup)
```

## Floci vs AWS
- **In CI:** tests that use Floci need no AWS account, no secrets in GitHub and no cleanup of real resources, and they cost nothing. The trade-off: Floci doesn't enforce IAM policies by default, so permission bugs only show up on real AWS. Before going live, run a smoke test against a real staging account, with credentials from GitHub OIDC rather than access keys.
| | Floci | Real AWS |
|---|---|---|
| Instance | A Docker container (`floci-ec2-<id>`) | A VM |
| SSH | `localhost:22xx`, user `root` | Public IP:22, user `ec2-user` (AL2023) |
| Opening port 3000 | A security group rule open to `0.0.0.0/0` makes Floci start a socat forwarder on localhost 30000–30999 | The same rule lets traffic in on the instance's public IP |
| Security groups | Not enforced as a firewall by default | Always enforced; default deny inbound |
| Persistence | Lost when the Floci container restarts (in-memory) | Lives until terminated; the EBS root volume keeps data across stop/start |

## Real-world notes
- `nohup … &` is fine for learning. On a real server, run the app under **systemd** (or pm2) so it restarts after crashes and reboots.
- Opening a port to `0.0.0.0/0` exposes it to the whole internet. In real setups, put the app behind an ALB and open the instance only to the ALB's security group.
- To set up a server repeatably, put the install and start steps in `--user-data` (or bake an AMI) instead of SSHing in by hand.

## Exercises
- [ ] Break a test on purpose (e.g. change the expected text), push, and watch the pipeline fail, then fix it.
- [ ] Add a `DELETE /files/:key` route with a test.
- [ ] Add a "deploy" job that only runs after `test` passes (`needs: test`).
- [ ] Add a `GET /time` route, redeploy with `scp`, and restart the app.
- [ ] Run it as a systemd service (`/etc/systemd/system/hello.service`).
- [ ] Launch a new instance whose `--user-data` installs Node and starts the app, with no SSH at all.
