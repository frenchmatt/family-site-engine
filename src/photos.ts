import { dataUrl, people } from "./data";
import type { Person, PersonPhoto } from "./types";

export function photoFor(personId: string): PersonPhoto | undefined {
  return people.find((person) => person.id === personId)?.photo;
}

export function photoSrc(photo: PersonPhoto): string {
  return dataUrl(photo.file);
}

export function photoThumbSrc(person: Person): string {
  const file = person.photo?.file ?? "";
  const name = file.split("/").pop() ?? "";
  return dataUrl(`photos/thumbs/${name}`);
}

export function publicPhotoUrl(url: string): string {
  if (!/^https:\/\//i.test(url)) return "";
  if (/drive\.google\.com/i.test(url)) return "";
  return url;
}
