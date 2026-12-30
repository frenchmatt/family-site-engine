import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const root = process.cwd();
const peoplePath = join(root, "data/people.json");
const examplePeoplePath = join(root, "example-data/people.json");
const configPath = join(root, "data/site.config.json");
const imagePattern = /\.(jpg|jpeg|png|webp|gif)$/i;

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function sameFile(a, b) {
  if (!existsSync(a) || !existsSync(b)) return false;
  return readFileSync(a).equals(readFileSync(b));
}

function trackedDataFiles() {
  try {
    return execFileSync("git", ["ls-files", "data"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

const trackedData = trackedDataFiles();
const hasExampleCopy = existsSync(peoplePath) && sameFile(peoplePath, examplePeoplePath);
const siteMode = trackedData.length > 0 || (existsSync(peoplePath) && !hasExampleCopy);

const ids = new Set();
const names = new Set();
const places = new Set();

if (siteMode) {
  if (!existsSync(peoplePath)) {
    console.error("check:no-family-data needs data/people.json so it can read the names and ids to forbid.");
    process.exit(1);
  }
  const peopleFile = readJson(peoplePath);
  const config = existsSync(configPath) ? readJson(configPath) : { families: [], places: {} };

  for (const person of peopleFile.people ?? []) {
    if (person.id) ids.add(person.id);
    if (person.name) names.add(person.name);
    if (person.short) names.add(person.short);
    for (const key of ["birthPlace", "deathPlace", "places"]) {
      if (typeof person[key] === "string" && person[key].trim().length >= 4) places.add(person[key].trim());
    }
  }
  for (const family of config.families ?? []) {
    if (family.id) ids.add(family.id);
    if (family.label) names.add(family.label);
  }
  for (const place of Object.keys(config.places ?? {})) {
    if (place.trim().length >= 4) places.add(place.trim());
  }
}

const templateFlag = process.argv.indexOf("--template");
const templatePath = templateFlag >= 0 ? resolve(process.argv[templateFlag + 1] ?? "") : "";

const failures = [];

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "data") files.push(full);
      else walk(full, files);
    } else files.push(full);
  }
  return files;
}

function isDataPath(file, base) {
  const rel = relative(base, file).split("\\").join("/");
  return rel === "data" || rel.startsWith("data/") || rel.includes("/data/");
}

function tokenPattern(value, flags) {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^A-Za-z0-9_])${escaped}([^A-Za-z0-9_]|$)`, flags);
}

function scanTree(base, label) {
  if (!existsSync(base)) {
    failures.push(`${label}: ${base} does not exist`);
    return;
  }
  const files = statSync(base).isDirectory() ? walk(base) : [base];
  for (const file of files) {
    if (statSync(file).isDirectory() || isDataPath(file, base) || relative(root, file).split("\\").join("/").startsWith("data/")) {
      failures.push(`${label}: contains data/ path ${relative(base, file) || file}`);
      continue;
    }
    const rel = relative(base, file).split("\\").join("/");
    const placeholderImage = label === "template" && (rel.startsWith("example-data/") || rel.includes("/example-data/"));
    if (imagePattern.test(file) && (label === "template" || label === "src" || label === "engine") && !placeholderImage) {
      failures.push(`${label}: contains image or photo ${rel}`);
      continue;
    }
    if (imagePattern.test(file)) continue;
    const text = readFileSync(file, "utf8");
    const shown = `${label}:${relative(base, file) || file}`;
    for (const id of ids) {
      if (tokenPattern(id, "").test(text)) failures.push(`${shown}: contains id ${id}`);
    }
    for (const name of names) {
      if (tokenPattern(name, "i").test(text)) failures.push(`${shown}: contains name ${name}`);
    }
    for (const place of places) {
      if (tokenPattern(place, "i").test(text)) failures.push(`${shown}: contains place ${place}`);
    }
  }
}

if (!siteMode) {
  if (trackedData.length) {
    failures.push("engine: git tracks files under data/");
  }
  if (!existsSync(examplePeoplePath)) {
    failures.push("engine: example-data/people.json is missing");
  }
}

scanTree(join(root, "src"), "src");
scanTree(join(root, "tests"), "tests");
if (existsSync(join(root, "README.md"))) scanTree(join(root, "README.md"), "readme");
if (existsSync(join(root, "example-data"))) scanTree(join(root, "example-data"), "example-data");

let extracted = "";
if (templatePath) {
  if (!existsSync(templatePath)) {
    failures.push(`template: ${templatePath} does not exist`);
  } else if (statSync(templatePath).isDirectory()) {
    scanTree(templatePath, "template");
  } else {
    extracted = mkdtempSync(join(tmpdir(), "family-template-"));
    execFileSync("tar", ["-xzf", templatePath, "-C", extracted]);
    scanTree(extracted, "template");
  }
}

if (extracted) rmSync(extracted, { recursive: true, force: true });

if (failures.length) {
  console.error(`check:no-family-data failed with ${failures.length} finding(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (siteMode) {
  const scope = templatePath ? "src/, tests/, README examples, and the template" : "src/, tests/, and README examples";
  console.log(`check:no-family-data passed: no family names, ids, places, or data/ files in ${scope}.`);
  console.log(`Checked ${ids.size} ids, ${names.size} names, and ${places.size} places.`);
} else {
  console.log("check:no-family-data passed: engine repo has no committed data/ or family files in src/, tests/, README, or example-data/.");
}
