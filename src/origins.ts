import type { OriginEntry, SiteConfig } from "./types";

export function originBranchIds(origin: Pick<OriginEntry, "branches" | "branch">): string[] {
  const listed = (origin.branches ?? []).map((id) => id.trim()).filter(Boolean);
  if (listed.length) return [...new Set(listed)];
  const single = origin.branch?.trim();
  return single ? [single] : [];
}

export function visibleOrigins(site: Pick<SiteConfig, "origins">): OriginEntry[] {
  return (site.origins ?? []).filter((entry) => entry.name.trim() && entry.place.trim());
}

export function hasOrigins(site: Pick<SiteConfig, "origins">): boolean {
  return visibleOrigins(site).length > 0;
}
