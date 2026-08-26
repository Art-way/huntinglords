import { cp, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");
const configuredUploadDir = process.env.UPLOAD_DIR || "shared/uploads";
const uploadDir = path.isAbsolute(configuredUploadDir)
  ? configuredUploadDir
  : path.join(root, configuredUploadDir);

await mkdir(path.join(standalone, ".next", "static"), { recursive: true });
await mkdir(path.join(standalone, "public"), { recursive: true });
await cp(path.join(root, ".next", "static"), path.join(standalone, ".next", "static"), {
  recursive: true,
  force: true,
});
await cp(path.join(root, "public"), path.join(standalone, "public"), {
  recursive: true,
  force: true,
});

const server = spawn(process.execPath, [path.join(standalone, "server.js")], {
  cwd: standalone,
  // The standalone server runs from .next/standalone, while uploads must
  // remain outside generated build output so rebuilds cannot remove them.
  env: { ...process.env, UPLOAD_DIR: uploadDir },
  stdio: "inherit",
});

server.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
