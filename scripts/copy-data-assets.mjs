import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";

if (!existsSync("data")) process.exit(0);
rmSync("public/data", { recursive: true, force: true });
mkdirSync("public/data", { recursive: true });
for (const dir of ["images", "photos", "docs"]) {
  if (existsSync(`data/${dir}`)) cpSync(`data/${dir}`, `public/data/${dir}`, { recursive: true });
}
