import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const root = process.cwd();
const staging = join(root, ".template-staging");
const artifactDir = existsSync("/opt/cursor/artifacts") ? "/opt/cursor/artifacts" : root;
const version = existsSync(join(root, "ENGINE_VERSION"))
  ? readFileSync(join(root, "ENGINE_VERSION"), "utf8").trim()
  : "template";
const artifact = join(artifactDir, `family-site-engine-${version}.tar.gz`);

execFileSync("npm", ["run", "check:no-family-data"], { stdio: "inherit" });

rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });

const include = [
  "src",
  "tests",
  "scripts/check-no-family-data.mjs",
  "scripts/copy-data-assets.mjs",
  "scripts/package-template.mjs",
  "scripts/prepare-data.mjs",
  "scripts/hash-src.mjs",
  "scripts/check-identical-src.mjs",
  "example-data",
  "public/favicon.svg",
  "public/robots.txt",
  "index.html",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "vite.config.ts",
  "README.md",
  "ENGINE_VERSION",
  ".gitignore",
];

for (const item of include) {
  const from = join(root, item);
  if (!existsSync(from)) continue;
  const to = join(staging, item);
  mkdirSync(join(to, ".."), { recursive: true });
  cpSync(from, to, { recursive: true });
}

rmSync(artifact, { force: true });
execFileSync("tar", ["-czf", artifact, "-C", staging, "."]);
rmSync(staging, { recursive: true, force: true });

execFileSync("npm", ["run", "check:no-family-data", "--", "--template", artifact], { stdio: "inherit" });
console.log(`Wrote ${artifact}`);
