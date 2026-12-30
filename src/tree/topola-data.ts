import type { ModelData, FamilyRecord, PersonRecord } from "topola/model";
import { partnerPairs } from "../partners";
import type { Conf, Person, Union } from "../types";
import { unionLineConf } from "../union-line";

/** Topola 4 calls this shape ModelData. It is the same indis/fams record as JsonGedcomData. */
export type JsonGedcomData = ModelData;

function yearOf(value?: string): number | undefined {
  const match = value?.match(/\d{4}/);
  return match ? Number(match[0]) : undefined;
}

function quayOf(conf: Conf | undefined): number {
  if (conf === "Lead") return 1;
  if (conf === "Likely") return 2;
  return 3;
}

function sexOf(person: Person | undefined): string | undefined {
  const relation = person?.relation.toLowerCase() ?? "";
  if (/\b(mother|grandmother|wife|aunt|grandaunt)\b/.test(relation)) return "female";
  if (/\b(father|grandfather|husband|uncle|granduncle)\b/.test(relation)) return "male";
  return undefined;
}

function splitName(name: string): { firstName: string; lastName?: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: name };
  return { firstName: parts.slice(0, -1).join(" "), lastName: parts[parts.length - 1] };
}

function partnersOf(union: Union, people: Map<string, Person>): { husb?: string; wife?: string } {
  const left = people.get(union.a);
  const right = union.b ? people.get(union.b) : undefined;
  const leftSex = sexOf(left);
  const rightSex = sexOf(right);
  if (leftSex === "female" && rightSex !== "female") return { husb: union.b, wife: union.a };
  if (rightSex === "male" && leftSex !== "male") return { husb: union.b, wife: union.a };
  return { husb: union.a, wife: union.b };
}

export function toJsonGedcomData(people: Person[], unions: Union[]): JsonGedcomData {
  const byId = new Map(people.map((person) => [person.id, person]));
  const fams: FamilyRecord[] = [];
  const famc = new Map<string, string>();
  const famsOf = new Map<string, string[]>();
  const addFamily = (id: string, union: Union) => {
    const partners = partnersOf(union, byId);
    const children = union.children.filter((child) => byId.has(child));
    const conf = unionLineConf(union, children.map((child) => byId.get(child)?.conf).find(Boolean));
    fams.push({
      id,
      husb: partners.husb && byId.has(partners.husb) ? partners.husb : undefined,
      wife: partners.wife && byId.has(partners.wife) ? partners.wife : undefined,
      children,
      marriage: { confidence: quayOf(conf) },
    });
    for (const partner of [partners.husb, partners.wife]) {
      if (!partner || !byId.has(partner)) continue;
      const list = famsOf.get(partner) ?? [];
      list.push(id);
      famsOf.set(partner, list);
    }
    for (const child of children) {
      if (!famc.has(child)) famc.set(child, id);
    }
  };

  unions.forEach((union, index) => addFamily(`F${index + 1}`, union));

  const covered = new Set(unions.filter((union) => union.b).map((union) => [union.a, union.b!].sort().join("|")));
  let extra = unions.length;
  for (const pair of partnerPairs(people, unions)) {
    const key = [pair.a, pair.b].sort().join("|");
    if (covered.has(key)) continue;
    covered.add(key);
    extra += 1;
    addFamily(`F${extra}`, { a: pair.a, b: pair.b, children: [] });
  }

  for (const person of people) {
    const parentFamily = famc.get(person.id);
    if (!parentFamily) continue;
    for (const sibling of person.siblings ?? []) {
      if (!byId.has(sibling) || famc.has(sibling)) continue;
      famc.set(sibling, parentFamily);
      const family = fams.find((item) => item.id === parentFamily);
      if (family && !family.children?.includes(sibling)) family.children = [...(family.children ?? []), sibling];
    }
  }

  const indis: PersonRecord[] = people.map((person) => {
    const name = splitName(person.name);
    const birthYear = yearOf(person.born);
    const deathYear = yearOf(person.died);
    const parentFamily = famc.get(person.id);
    const parentUnion = parentFamily ? unions[Number(parentFamily.slice(1)) - 1] : undefined;
    return {
      id: person.id,
      firstName: name.firstName,
      lastName: name.lastName,
      famc: parentFamily,
      fams: famsOf.get(person.id) ?? [],
      sex: sexOf(person),
      hideId: true,
      hideSex: true,
      confidence: quayOf(person.conf),
      parentLinkConfidence: parentUnion ? quayOf(unionLineConf(parentUnion, person.conf)) : undefined,
      birth: birthYear ? { date: { year: birthYear } } : undefined,
      death: deathYear ? { date: { year: deathYear } } : undefined,
    };
  });

  return { indis, fams };
}
