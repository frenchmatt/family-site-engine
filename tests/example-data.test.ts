import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const required = [
  "example-data/people.json",
  "example-data/site.config.json",
  "example-data/events.json",
  "example-data/stories.json",
  "example-data/treasures.json",
  "example-data/mysteries.json",
];

describe("example data", () => {
  it("ships a tiny standalone fixture set", () => {
    for (const file of required) expect(existsSync(file)).toBe(true);

    const peopleFile = JSON.parse(readFileSync("example-data/people.json", "utf8")) as {
      people: { id: string; living?: boolean; born?: string; died?: string }[];
      unions: { a: string; b?: string; children: string[] }[];
    };
    const config = JSON.parse(readFileSync("example-data/site.config.json", "utf8")) as {
      homePersonId: string;
      families: { memberIds: string[] }[];
      origins?: { name: string; place: string; conf: string }[];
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
    }
    for (const union of peopleFile.unions) {
      expect(ids.has(union.a)).toBe(true);
      if (union.b) expect(ids.has(union.b)).toBe(true);
      for (const child of union.children) expect(ids.has(child)).toBe(true);
    }
    for (const origin of config.origins ?? []) {
      expect(origin.name.length).toBeGreaterThan(0);
      expect(origin.place.length).toBeGreaterThan(0);
      expect(["Confirmed", "Likely", "Lead"]).toContain(origin.conf);
    }
  });
});
