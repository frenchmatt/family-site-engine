import { useEffect, useRef } from "react";
import { families, paths, site } from "../data";
import { pointsForStop } from "../map-points";
import { FilterBar } from "./FilterBar";

interface MapSectionProps {
  filter: string;
  onFilter: (filter: string) => void;
}

function colorFor(branch: string) {
  return families.find((family) => family.id === branch)?.color ?? "#5c5346";
}

export function MapSection({ filter, onFilter }: MapSectionProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    let cancelled = false;
    let map: import("leaflet").Map | undefined;

    void (async () => {
      const leaflet = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !host.current) return;

      map = leaflet.map(host.current, { scrollWheelZoom: false });
      leaflet
        .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 18,
        })
        .addTo(map);

      const bounds: [number, number][] = [];
      const routes = paths.filter((path) => filter === "all" || path.branch === filter);

      for (const route of routes) {
        const latlngs: [number, number][] = [];
        for (const stop of route.stops) {
          for (const point of pointsForStop(stop.place)) {
            latlngs.push([point.lat, point.lng]);
            bounds.push([point.lat, point.lng]);
            leaflet
              .circleMarker([point.lat, point.lng], {
                radius: 6,
                color: colorFor(route.branch),
                fillColor: "#fffaf3",
                fillOpacity: 1,
                weight: 2,
              })
              .bindPopup(`<strong>${stop.when}</strong><br>${stop.place}${stop.note ? `<br>${stop.note}` : ""}`)
              .addTo(map);
          }
        }
        if (latlngs.length > 1) {
          leaflet
            .polyline(latlngs, { color: colorFor(route.branch), weight: 3, opacity: 0.85 })
            .bindPopup(route.title)
            .addTo(map);
          for (let i = 1; i < latlngs.length; i++) {
            const [lat1, lng1] = latlngs[i - 1];
            const [lat2, lng2] = latlngs[i];
            const mid: [number, number] = [(lat1 + lat2) / 2, (lng1 + lng2) / 2];
            const angle = (Math.atan2(lng2 - lng1, lat2 - lat1) * 180) / Math.PI;
            leaflet
              .marker(mid, {
                icon: leaflet.divIcon({
                  className: "map-arrow",
                  html: `<span style="transform:rotate(${angle}deg);color:${colorFor(route.branch)}">➤</span>`,
                  iconSize: [18, 18],
                  iconAnchor: [9, 9],
                }),
                keyboard: false,
              })
              .addTo(map);
          }
        }
      }

      if (bounds.length) map.fitBounds(bounds, { padding: [24, 24] });
      else map.setView(site.mapCenter, site.mapZoom);
    })();

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [filter]);

  return (
    <section className="section">
      <div className="section-head">
        <h2>Migration map</h2>
        <p>Dated stops from the family routes. Choose a branch to narrow the map.</p>
      </div>
      <FilterBar filter={filter} onFilter={onFilter} />
      <div ref={host} className="map-host" role="region" aria-label="Migration map" />
      <ul className="path-list">
        {paths.filter((path) => filter === "all" || path.branch === filter).map((path) => (
          <li key={path.id}>
            <strong>{path.title}</strong>
            <span>
              {path.stops.map((stop) => `${stop.when}: ${stop.place}`).join(" → ")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
