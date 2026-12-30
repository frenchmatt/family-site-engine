import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const required = [
  "people.json",
  "site.config.json",
  "events.json",
  "stories.json",
  "treasures.json",
  "mysteries.json",
];

function missingRequired(dir) {
  return required.filter((file) => !existsSync(join(dir, file)));
}

if (existsSync("data/people.json")) {
  const missing = missingRequired("data");
  if (missing.length) {
    console.error(`data/ is missing required file(s): ${missing.join(", ")}`);
    process.exit(1);
  }
  process.exit(0);
}

if (!existsSync("example-data/people.json")) {
  console.error("Build needs data/ from a family site, or example-data/ for a standalone engine build.");
  process.exit(1);
}

const missingExample = missingRequired("example-data");
if (missingExample.length) {
  console.error(`example-data/ is missing required file(s): ${missingExample.join(", ")}`);
  process.exit(1);
}

mkdirSync("data", { recursive: true });
for (const name of readdirSync("example-data")) {
  if (name === "README.md") continue;
  cpSync(join("example-data", name), join("data", name), { recursive: true });
}

console.log("No site data/ found. Copied example-data/ into data/ for this standalone build.");
