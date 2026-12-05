// Same pattern as shared/aws.ts, copied here so the app can be deployed on its own (scp of src/ only).
import { S3Client } from "@aws-sdk/client-s3";

const endpoint = process.env.AWS_ENDPOINT_URL ?? "http://localhost:4566";

// Safety: this lab must never talk to real AWS.
if (!/^https?:\/\/(localhost|127\.0\.0\.1|floci)(:\d+)?/.test(endpoint)) {
  throw new Error(`Refusing to run: AWS_ENDPOINT_URL (${endpoint}) is not a local Floci endpoint`);
}

export const s3 = new S3Client({
  region: process.env.AWS_DEFAULT_REGION ?? "us-east-1",
  endpoint,
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
  forcePathStyle: true, // path-style URLs (http://localhost:4566/<bucket>/<key>) for a local endpoint
});
