import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const sourceRoot = join(root, "assets-b64");
const publicRoot = join(root, "public");

if (!existsSync(sourceRoot)) {
  process.exit(0);
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, files);
    else if (entry.name.endsWith(".b64")) files.push(path);
  }
  return files;
}

for (const file of walk(sourceRoot)) {
  const relativePath = relative(sourceRoot, file).replace(/\.b64$/, "");
  const dest = join(publicRoot, relativePath);
  if (existsSync(dest)) continue;
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, Buffer.from(readFileSync(file, "utf8"), "base64"));
  console.log(`decoded ${relativePath}`);
}
