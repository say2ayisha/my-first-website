import fs from "fs";
import os from "os";
import path from "path";

/**
 * Resolves the writable storage directory for JSON stores and uploaded media.
 * Uses local `<project>/data` on standard servers/dev, and falls back to OS temp
 * directory on read-only serverless runtimes such as Vercel.
 */
export function getDataDir(): string {
  if (process.env.DATA_DIR) {
    return process.env.DATA_DIR;
  }
  const localDir = path.join(process.cwd(), "data");
  if (!process.env.VERCEL) {
    return localDir;
  }
  const tmpDir = path.join(os.tmpdir(), "atelier-surface-data");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  return tmpDir;
}
