#!/usr/bin/env bash
# Phase 0 — Getting Started: every CLI command run, in order, with a one-line comment.

# Start Floci in the background (pulls floci/floci:latest on first run)
docker compose up -d

# Check container status — expect "Up ... (healthy)" and 0.0.0.0:4566->4566
docker compose ps

# Tail the logs; wait for "=== AWS Local Emulator Ready ==="
docker compose logs --tail 15 floci

# Load the lab env vars (endpoint, region, test/test credentials) into this shell
source .envrc.example

# Health check — empty output + exit code 0 means Floci is answering S3 calls
aws s3 ls

# --- 2026-12-02 ---
# Restart the existing lab container (it was stopped: Exited 137); compose recreated it
docker compose up -d

# Wait until Floci's health endpoint answers
curl -fsS http://localhost:4566/_floci/health

# Show the storage mode Floci started with (global "memory"; resourceexplorer2 is hybrid → ./data)
docker compose logs floci | grep -iE 'storage|persist'

# List the AWS services this Floci instance has enabled (floci-cli; 121 on floci 2.1.0)
floci aws services -o json
