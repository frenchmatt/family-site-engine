import eventsJson from "../data/events.json";
import mysteriesJson from "../data/mysteries.json";
import peopleJson from "../data/people.json";
import siteJson from "../data/site.config.json";
import storiesJson from "../data/stories.json";
import treasuresJson from "../data/treasures.json";
import { firstSpouseMap, partnerPairs } from "./partners";
import type {
  FamilyConfig,
  FamilyEvent,
  MysteriesFile,
  PeopleFile,
  Person,
  SiteConfig,
  Story,
  Treasure,
  Union,
} from "./types";

const peopleFile = peopleJson as unknown as PeopleFile;

export const site = siteJson as unknown as SiteConfig;
export const people = peopleFile.people;
export const unions = peopleFile.unions;
export const docs = peopleFile.docs;
export const paths = peopleFile.paths;
export const events = eventsJson as unknown as FamilyEvent[];
export const stories = storiesJson as unknown as Story[];
export const treasures = treasuresJson as unknown as Treasure[];
export const mysteries = mysteriesJson as unknown as MysteriesFile;

export const peopleById = new Map(people.map((person) => [person.id, person]));

export const families: FamilyConfig[] = site.families;

const familyByMember = new Map<string, FamilyConfig>();
for (const family of families) {
  for (const id of family.memberIds) familyByMember.set(id, family);
}

export function familyOfPerson(id: string): FamilyConfig | undefined {
  return familyByMember.get(id);
}

export function familyLabel(id: string): string {
  return families.find((family) => family.id === id)?.label ?? id;
}

export const partners = partnerPairs(people, unions);

export function spouseLinks(): Map<string, string> {
  return firstSpouseMap(partners);
}

export const spouseOf = spouseLinks();

export function yearOf(value?: string): string {
  if (!value) return "";
  const match = value.match(/\d{4}/);
  return match ? match[0] : "";
}

export function yearsOf(person: Person): string {
  if (person.living) return "";
  const born = yearOf(person.born);
  const died = yearOf(person.died);
  if (born && died) return `${born}–${died}`;
  if (born) return `b. ${born}`;
  if (died) return `d. ${died}`;
  return "";
}

export function parentsOf(id: string): string[] {
  const union = unions.find((item) => item.children.includes(id));
  if (!union) return [];
  return [union.a, union.b].filter((value): value is string => Boolean(value));
}

export function childrenOf(id: string): string[] {
  const ids: string[] = [];
  for (const union of unions) {
    if (union.a === id || union.b === id) {
      for (const child of union.children) {
        if (!ids.includes(child)) ids.push(child);
      }
    }
  }
  return ids;
}

export function familyOf(id: string): string[] {
  const person = peopleById.get(id);
  const ids = [...(person?.siblings ?? []), ...childrenOf(id)];
  return [...new Set(ids)].filter((item) => item !== id && peopleById.has(item));
}

export function docLabel(id: string): string {
  return docs[id]?.label ?? id;
}

export function docImage(id: string): string | undefined {
  const file = docs[id]?.file;
  return file ? dataUrl(file) : undefined;
}

export function dataUrl(file: string): string {
  return `/data/${file.replace(/^\/+/, "")}`;
}

export function publicSourceUrl(url: string): string {
  if (!/^https:\/\//i.test(url)) return "";
  if (/drive\.google\.com/i.test(url)) return "";
  return url;
}

export function unionForChild(id: string): Union | undefined {
  return unions.find((item) => item.children.includes(id));
}
