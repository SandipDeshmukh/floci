# 2026-12-02 — First CLI calls

**Phase:** Phase 0 — Getting Started
**Goal for today:** Restart Floci, then make the first S3 / SQS / DynamoDB CLI calls.

## What I did
0. **Detour (off-roadmap): EC2 + SSH.** Launched Amazon Linux 2023 instances in Floci and tried to SSH into them. See the errors below.
1. Installed the `floci` agent skill: `npx skills add floci-io/floci-cli` (files in `.agents/skills/floci`, linked from `.claude/skills/floci`, pinned in `skills-lock.json` at commit `80bb21f`). The installer showed scanner warnings (Socket: 1 alert; Snyk: medium risk). I read the skill and both scripts; nothing malicious found. The warnings are most likely about the `curl … | sh` install step.
2. Restarted Floci with `docker compose up -d`. The container `awsfloci-floci-1` had been stopped (`Exited (137)`) for 7 weeks; compose recreated it. floci 2.1.0 native started in 0.228s.
3. Health check `aws s3 ls` → empty output, exit 0.
4. `floci aws services -o json` → 121 services enabled.

5. Deployed a plain Express hello-world to instance `i-f291c7a7d835e5cb1` by hand: installed `nodejs22` with dnf, opened TCP 3000 on `sg-default-us-east-1`, copied the code with `scp`, ran `npm install`, then started it with `nohup npm start`. Works from the Mac at `http://172.31.32.15:3000/` and `http://localhost:30002/`. Code and commands are in `06-projects/00-ec2-hello-express/`.

## Commands / code
```bash
npx skills add floci-io/floci-cli
docker compose up -d
curl -fsS http://localhost:4566/_floci/health
docker compose logs floci | grep -iE 'storage|persist'
source .envrc.example && aws s3 ls
floci aws services -o json
```

## Errors & fixes
| Error | Cause | Fix |
|---|---|---|
| ssh: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` for `172.31.32.11` | An earlier instance had the same IP, and its host key was saved in `~/.ssh/known_hosts` (line 8). Each new instance creates a new host key. | Checked the new fingerprint against the instance (`docker exec … ssh_host_ed25519_key.pub \| ssh-keygen -lf -` → `SHA256:FcZLbOp9…Tahc`), then `ssh-keygen -R 172.31.32.11` |
| ssh: `Load key "lab-key.pem": invalid format` → `Permission denied (publickey…)` | `lab-key.pem` was empty (0 bytes). `create-key-pair` failed (most likely the env vars weren't loaded), but `>` had already created the file. No key pair called `lab-key` existed, so the instances had no `authorized_keys`. | `rm -f lab-key.pem`, run `create-key-pair` again (check the file starts with `-----BEGIN`), terminate the instances without a key and launch new ones with `--key-name lab-key` |
| `/root/.bashrc: line 1: /home/linuxbrew/.linuxbrew/bin/brew: No such file or directory` at every SSH login | A partial Homebrew install had added a `brew shellenv` line to `.bashrc`, but Homebrew itself was never installed | `sed -i.bak '/linuxbrew/d' ~/.bashrc` on the instance. Use dnf for Node instead. |

## Floci vs AWS notes
- A security group ingress rule open to `0.0.0.0/0` makes Floci start a `socat` forwarder container (`floci-ec2-fwd-<id>-<port>`) on a localhost port in the range 30000–30999. The Floci log line `Published EC2 instance … app port 3000 on host port 30002` shows which port. On AWS the same rule opens the port on the instance's public IP.
- **EC2 `run-instances` with a key pair that doesn't exist works in Floci.** The instance launches with no SSH key. Real AWS refuses with `InvalidKeyPair.NotFound`.
- In Floci an EC2 instance is a Docker container (`floci-ec2-<id>`). Port 22 is mapped to a port on the Mac in the range 2200–2299, the SSH user is `root`, and there is no password (key only, as on AWS). On AWS the user depends on the image (`ec2-user` for Amazon Linux, `ubuntu` for Ubuntu).
- The skill's `floci aws start` creates its own container named `floci` on port 4566. This lab uses the Compose container (`awsfloci-floci-1`), so I used `docker compose`. Running both at once would clash on port 4566.

## Key learnings
- Answer to last session's question: the global storage mode is `memory`. The log line `Storage mode: persistent (state for resourceexplorer2=hybrid ...)` means that one service alone writes to `./data`. S3, SQS, DynamoDB and other resources are lost when the container restarts. Persistence settings come in Phase 1.
- `floci aws services -o json` is a quick way to confirm a service is enabled before starting it.

## Next session
- Do the Phase 0 exercises: S3 bucket `lab-bucket` (upload + list), SQS queue `lab-queue` (send + receive), DynamoDB table `lab-table` (pk, on-demand; put + get). Note the account ID `000000000000` in ARNs and URLs.
- Optional EC2 follow-up exercises are in `06-projects/00-ec2-hello-express/README.md`.
- Remember: state is in-memory. A Floci restart deletes the EC2 instances, the security group rule and everything installed on them.
