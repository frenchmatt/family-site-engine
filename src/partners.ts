import type { Person, Union } from "./types";

export interface PartnerPair {
  a: string;
  b: string;
}

function spouseParts(value: string): string[] {
  return value
    .split(";")
    .map((part) => part.replace(/^\s*\d+\)\s*/, "").replace(/\s*\(m\.[^)]*\)\s*$/i, "").trim())
    .filter(Boolean);
}

function nameTokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function uniqueSpouseMatch(people: Person[], spouse: string, personId: string): Person | undefined {
  const exact = people.filter((other) => other.id !== personId && (other.name === spouse || other.short === spouse));
  if (exact.length === 1) return exact[0];
  const wanted = nameTokens(spouse);
  if (wanted.length < 2) return undefined;
  const matches = people.filter((other) => {
    if (other.id === personId) return false;
    const have = new Set(nameTokens(`${other.name} ${other.short}`));
    return wanted.every((token) => have.has(token));
  });
  return matches.length === 1 ? matches[0] : undefined;
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function partnerPairs(people: Person[], unions: Union[], spouses?: Map<string, string>): PartnerPair[] {
  const ids = new Set(people.map((person) => person.id));
  const seen = new Set<string>();
  const pairs: PartnerPair[] = [];
  const add = (a: string | undefined, b: string | undefined) => {
    if (!a || !b || a === b || !ids.has(a) || !ids.has(b)) return;
    const key = pairKey(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push({ a, b });
  };

  for (const union of unions) add(union.a, union.b);
  if (spouses) {
    for (const [personId, partnerId] of spouses) add(personId, partnerId);
  }
  for (const person of people) {
    if (person.spouseOf) add(person.id, person.spouseOf);
    if (!person.spouse) continue;
    for (const part of spouseParts(person.spouse)) {
      const match = uniqueSpouseMatch(people, part, person.id);
      if (match) add(person.id, match.id);
    }
  }
  return pairs;
}

export function firstSpouseMap(pairs: PartnerPair[]): Map<string, string> {
  const links = new Map<string, string>();
  for (const pair of pairs) {
    if (!links.has(pair.a)) links.set(pair.a, pair.b);
    if (!links.has(pair.b)) links.set(pair.b, pair.a);
  }
  return links;
}

export function partnersById(pairs: PartnerPair[]): Map<string, string[]> {
  const partners = new Map<string, string[]>();
  const add = (id: string, partner: string) => {
    const list = partners.get(id) ?? [];
    if (!list.includes(partner)) list.push(partner);
    partners.set(id, list);
  };
  for (const pair of pairs) {
    add(pair.a, pair.b);
    add(pair.b, pair.a);
  }
  return partners;
}
