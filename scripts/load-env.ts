import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

// CLI seed scripts do not pass through Next.js, so load the private local
// environment first and then fill any remaining values from the shared file.
for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) loadEnvFile(file);
}
