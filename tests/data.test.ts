import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("site data", () => {
  it("keeps family files together when data is present", () => {
    if (!existsSync("data/people.json")) return;
    const peopleFile = JSON.parse(readFileSync("data/people.json", "utf8")) as {
      people: { id: string; living?: boolean; born?: string; died?: string; photo?: { file: string } }[];
      unions: { a: string; b?: string; children: string[] }[];
    };
    const config = JSON.parse(readFileSync("data/site.config.json", "utf8")) as {
      homePersonId: string;
      families: { id: string; memberIds: string[] }[];
    };
    const ids = new Set(peopleFile.people.map((person) => person.id));
    expect(ids.has(config.homePersonId)).toBe(true);
    const members = config.families.flatMap((family) => family.memberIds);
    expect(new Set(members).size).toBe(members.length);
    for (const id of ids) expect(members).toContain(id);
    for (const person of peopleFile.people) {
      if (person.living) {
        expect(person.born).toBeUndefined();
        expect(person.died).toBeUndefined();
      }
      if (person.photo) expect(existsSync(`data/${person.photo.file}`)).toBe(true);
    }
    for (const union of peopleFile.unions) {
      expect(ids.has(union.a)).toBe(true);
      if (union.b) expect(ids.has(union.b)).toBe(true);
      for (const child of union.children) expect(ids.has(child)).toBe(true);
    }
    for (const file of ["events.json", "stories.json", "treasures.json", "mysteries.json", "site.config.json"]) {
      expect(existsSync(`data/${file}`)).toBe(true);
    }
  });
});
