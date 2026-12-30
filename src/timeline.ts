import type { FamilyEvent } from "./types";

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function monthNumber(token: string): number {
  const key = token.slice(0, 3).toLowerCase();
  return MONTHS.findIndex((month) => month.startsWith(key)) + 1;
}

export interface DateKey {
  year: number;
  month: number;
  day: number;
}

export function dateKey(when: string, fallbackYear: number): DateKey {
  const text = when.replace(/[–—]/g, "-");
  const yearMatch = text.match(/\d{4}/);
  const year = yearMatch ? Number(yearMatch[0]) : Math.floor(fallbackYear);
  const full = text.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),?\s+\d{4}/i,
  );
  if (full) {
    return {
      year,
      month: monthNumber(full[1]),
      day: Number(full[2]),
    };
  }
  const monthOnly = text.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}/i);
  if (monthOnly) {
    return {
      year,
      month: monthNumber(monthOnly[1]),
      day: 0,
    };
  }
  return { year, month: 0, day: 0 };
}

export function compareEvents(a: FamilyEvent, b: FamilyEvent): number {
  const left = dateKey(a.when, a.year);
  const right = dateKey(b.when, b.year);
  return left.year - right.year || left.month - right.month || left.day - right.day;
}

export function timelinePhotoFile(
  event: Pick<FamilyEvent, "photo" | "people">,
  people: { id: string; photo?: { file: string } }[],
): string | undefined {
  if (event.photo) return event.photo;
  const byId = new Map(people.map((person) => [person.id, person]));
  for (const id of event.people) {
    const file = byId.get(id)?.photo?.file;
    if (file) return file;
  }
  return undefined;
}

export function timelineThumbPath(file: string): string {
  const name = file.split("/").pop() ?? file;
  return `photos/thumbs/${name}`;
}

export function sortEvents(events: FamilyEvent[]): FamilyEvent[] {
  return events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => compareEvents(a.event, b.event) || a.index - b.index)
    .map((item) => item.event);
}
