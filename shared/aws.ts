const endpoint = process.env.AWS_ENDPOINT_URL ?? "http://localhost:4566";

// Safety: this lab must never talk to real AWS.
if (!/^https?:\/\/(localhost|127\.0\.0\.1|floci)(:\d+)?/.test(endpoint)) {
  throw new Error(`Refusing to run: AWS_ENDPOINT_URL (${endpoint}) is not a local Floci endpoint`);
}

export const awsConfig = {
  region: process.env.AWS_DEFAULT_REGION ?? "us-east-1",
  endpoint,
  credentials: { accessKeyId: "test", secretAccessKey: "test" },
};

// S3 needs path-style addressing against a local endpoint
export const s3Config = { ...awsConfig, forcePathStyle: true };
