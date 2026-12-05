import express, { type Request, type Response } from "express";
import os from "node:os";
import { GetObjectCommand, NoSuchKey, PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";

// The app is built by a function so tests can pass in their own S3 client and bucket.
export function createApp(s3: S3Client, bucket: string) {
  const app = express();

  app.get("/", (_req: Request, res: Response) => {
    res.json({ message: "Hello from EC2 on Floci!", host: os.hostname(), node: process.version });
  });

  // Health endpoint: what a load balancer target group would check on real AWS
  app.get("/health", (_req: Request, res: Response) => {
    res.send("ok");
  });

  // Save the request body as an S3 object
  app.put("/files/:key", express.text({ type: "*/*" }), async (req: Request<{ key: string }>, res: Response) => {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: req.params.key, Body: req.body, ContentType: "text/plain" }));
    res.status(201).json({ bucket, key: req.params.key });
  });

  // Read an S3 object back; a missing key is a 404, not a 500
  app.get("/files/:key", async (req: Request<{ key: string }>, res: Response) => {
    try {
      const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: req.params.key }));
      res.type("text/plain").send(await obj.Body!.transformToString());
    } catch (err) {
      if (err instanceof NoSuchKey) return res.status(404).json({ error: "not found" });
      throw err;
    }
  });

  return app;
}
