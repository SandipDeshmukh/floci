// Integration tests: the real app against real S3 calls on Floci (locally, or the Floci service container in CI).
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { CreateBucketCommand, DeleteBucketCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { createApp } from "../src/app.ts";
import { s3 } from "../src/aws.ts";

const bucket = `test-${Date.now()}`; // unique per run, so runs never collide
let server: Server;
let base: string;

before(async () => {
  await s3.send(new CreateBucketCommand({ Bucket: bucket }));
  server = createApp(s3, bucket).listen(0); // port 0 = any free port
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  server.close();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: "hello.txt" }));
  await s3.send(new DeleteBucketCommand({ Bucket: bucket }));
});

test("GET /health returns ok", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});

test("PUT then GET /files/:key round-trips through S3", async () => {
  const put = await fetch(`${base}/files/hello.txt`, { method: "PUT", body: "hi from the test" });
  assert.equal(put.status, 201);

  const get = await fetch(`${base}/files/hello.txt`);
  assert.equal(get.status, 200);
  assert.equal(await get.text(), "hi from the test");
});

test("GET /files/:key for a missing key returns 404", async () => {
  const res = await fetch(`${base}/files/does-not-exist.txt`);
  assert.equal(res.status, 404);
});
