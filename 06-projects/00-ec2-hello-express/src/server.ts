// Starts the app. Node 22+ runs this .ts file directly (built-in type stripping, no build step).
import { createApp } from "./app.ts";
import { s3 } from "./aws.ts";

const port = Number(process.env.PORT ?? 3000);
const bucket = process.env.BUCKET ?? "hello-express-files";

// 0.0.0.0, not localhost: the app must accept connections coming from outside the instance
createApp(s3, bucket).listen(port, "0.0.0.0", () => console.log(`listening on :${port}, bucket ${bucket}`));
