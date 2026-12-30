import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { hashSrcTree } from "./hash-src.mjs";

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index < 0) return "";
  return process.argv[index + 1] ?? "";
}

function readVersionFile(path) {
  if (!existsSync(path)) return "";
  return readFileSync(path, "utf8").trim();
}

const enginePath = resolve(argValue("--engine") || process.env.FAMILY_SITE_ENGINE || "");
const ref = argValue("--ref") || readVersionFile("ENGINE_VERSION") || "v1.0.0";
const siteSrc = resolve(argValue("--src") || "src");

if (!enginePath) {
  console.error("Usage: node scripts/check-identical-src.mjs --engine <path-to-family-site-engine> [--ref v1.0.0]");
  process.exit(1);
}

if (!existsSync(enginePath)) {
  console.error(`Engine path does not exist: ${enginePath}`);
  process.exit(1);
}

if (!existsSync(siteSrc)) {
  console.error(`Site src/ does not exist: ${siteSrc}`);
  process.exit(1);
}

const extracted = mkdtempSync(join(tmpdir(), "family-site-engine-src-"));

try {
  let engineSrc = join(enginePath, "src");
  if (existsSync(join(enginePath, ".git"))) {
    execFileSync("git", ["-C", enginePath, "rev-parse", "--verify", `${ref}^{commit}`], { stdio: "pipe" });
    const tarPath = join(extracted, "src.tar");
    const archive = execFileSync("git", ["-C", enginePath, "archive", "--format=tar", ref, "src"]);
    writeFileSync(tarPath, archive);
    execFileSync("tar", ["-xf", tarPath, "-C", extracted]);
    engineSrc = join(extracted, "src");
  } else if (!existsSync(engineSrc)) {
    throw new Error(`${enginePath} has no src/ directory and is not a git checkout`);
  }

  const site = hashSrcTree(siteSrc);
  const engine = hashSrcTree(engineSrc);

  if (site.hash === engine.hash) {
    console.log(`identical-src passed: site src/ matches engine ${ref}`);
    console.log(`sha256 ${site.hash}`);
    process.exit(0);
  }

  console.error(`identical-src failed: site src/ does not match engine ${ref}`);
  console.error(`site   ${site.hash}`);
  console.error(`engine ${engine.hash}`);

  const siteFiles = new Set(site.files);
  const engineFiles = new Set(engine.files);
  for (const file of engine.files) {
    if (!siteFiles.has(file)) console.error(`- missing in site: src/${file}`);
  }
  for (const file of site.files) {
    if (!engineFiles.has(file)) console.error(`- extra in site: src/${file}`);
  }
  for (const file of site.files) {
    if (!engineFiles.has(file)) continue;
    const left = readFileSync(join(siteSrc, file));
    const right = readFileSync(join(engineSrc, file));
    if (!left.equals(right)) console.error(`- differs: src/${file}`);
  }
  process.exit(1);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
} finally {
  rmSync(extracted, { recursive: true, force: true });
}
