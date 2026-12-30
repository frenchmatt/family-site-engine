import { site } from "./data";

export interface MapPoint {
  place: string;
  lat: number;
  lng: number;
}

function coordsFor(place: string): [number, number] | undefined {
  if (site.places[place]) return site.places[place];
  const key = Object.keys(site.places).find((item) => place.startsWith(item) || item.startsWith(place));
  return key ? site.places[key] : undefined;
}

export function pointsForStop(place: string): MapPoint[] {
  if (place.includes("→")) {
    const [from, to] = place.split("→").map((part) => part.split(",")[0].trim());
    const points: MapPoint[] = [];
    const start = coordsFor(from);
    const end = coordsFor(to);
    if (start) points.push({ place: from, lat: start[0], lng: start[1] });
    if (end) points.push({ place: to, lat: end[0], lng: end[1] });
    return points;
  }
  const coords = coordsFor(place);
  if (!coords) return [];
  return [{ place, lat: coords[0], lng: coords[1] }];
}
