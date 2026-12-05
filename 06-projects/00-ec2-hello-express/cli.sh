#!/usr/bin/env bash
# Deploy the Express hello-world to a Floci EC2 instance by hand (scp + ssh).
# Run from the repo root after: source .envrc.example
# Instance used: i-f291c7a7d835e5cb1 (172.31.32.15, SSH on localhost:2202)

# Allow inbound TCP 3000 from anywhere on the default security group (Floci then publishes it on a localhost 30000–30999 port)
aws ec2 authorize-security-group-ingress --group-id sg-default-us-east-1 --protocol tcp --port 3000 --cidr 0.0.0.0/0

# Install Node 22 + npm on the instance (Amazon Linux 2023 packages)
ssh -i lab-key.pem -p 2202 root@localhost 'dnf install -y nodejs22 nodejs22-npm && node -v'

# Copy the app code to ~/app on the instance
ssh -i lab-key.pem -p 2202 root@localhost 'mkdir -p ~/app'
scp -i lab-key.pem -P 2202 -r 06-projects/00-ec2-hello-express/package.json 06-projects/00-ec2-hello-express/src root@localhost:~/app/

# Install production dependencies on the instance
ssh -i lab-key.pem -p 2202 root@localhost 'cd ~/app && npm install --omit=dev'

# Start the app in the background so it keeps running after SSH disconnects; output goes to app.log
ssh -i lab-key.pem -p 2202 root@localhost 'cd ~/app && nohup npm start > app.log 2>&1 < /dev/null &'

# Test it from inside the instance
ssh -i lab-key.pem -p 2202 root@localhost 'curl -s localhost:3000/health'

# Find the localhost port Floci published for app port 3000
docker ps --format '{{.Names}}\t{{.Ports}}' | grep fwd-i-f291c7a7d835e5cb1

# Test from the Mac: via the instance IP, or via the published localhost port
curl http://172.31.32.15:3000/
curl http://localhost:30002/

# Stop the app
ssh -i lab-key.pem -p 2202 root@localhost 'pkill -f "node src/server.ts"'

# --- 2026-12-06: CI pipeline (GitHub Actions + Floci) ---
# Install the project's dependencies (S3 SDK, express, typescript, types)
cd 06-projects/00-ec2-hello-express && npm install

# Type-check: Node only strips types, it never checks them, so tsc does that
npm run typecheck

# Run the integration tests against local Floci (needs: source ../../.envrc.example)
npm test

# Same steps as CI, from a clean install (npm ci uses package-lock.json exactly)
rm -rf node_modules && npm ci && npm run typecheck && npm test

# Confirm no test buckets were left behind in Floci
aws s3 ls | grep test- || echo none
