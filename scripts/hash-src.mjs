import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

export function listSrcFiles(root) {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) files.push(full);
    }
  }
  walk(root);
  return files.sort((a, b) => relative(root, a).localeCompare(relative(root, b)));
}

export function hashSrcTree(srcRoot) {
  if (!statSync(srcRoot).isDirectory()) {
    throw new Error(`${srcRoot} is not a directory`);
  }
  const hash = createHash("sha256");
  const files = listSrcFiles(srcRoot);
  for (const file of files) {
    const rel = relative(srcRoot, file).split("\\").join("/");
    const content = readFileSync(file);
    hash.update(rel);
    hash.update("\0");
    hash.update(content);
    hash.update("\0");
  }
  return { hash: hash.digest("hex"), files: files.map((file) => relative(srcRoot, file).split("\\").join("/")) };
}

const invokedDirectly = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  const srcRoot = process.argv[2] ?? "src";
  const result = hashSrcTree(srcRoot);
  console.log(result.hash);
}
