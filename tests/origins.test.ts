import { describe, expect, it } from "vitest";
import { hasOrigins, originBranchIds, visibleOrigins } from "../src/origins";

describe("origins section", () => {
  it("hides the section when origins are missing or empty", () => {
    expect(hasOrigins({})).toBe(false);
    expect(hasOrigins({ origins: [] })).toBe(false);
    expect(visibleOrigins({ origins: [] })).toEqual([]);
  });

  it("keeps named origin entries and their confidence labels", () => {
    const origins = visibleOrigins({
      origins: [
        { name: "North", place: "Example Town", conf: "Confirmed", note: "Example origin note." },
        { name: "South", place: "Sample Harbor", conf: "Lead" },
        { name: "  ", place: "Nowhere", conf: "Likely" },
      ],
    });
    expect(hasOrigins({ origins })).toBe(true);
    expect(origins.map((entry) => entry.conf)).toEqual(["Confirmed", "Lead"]);
    expect(origins[0]?.name).toBe("North");
    expect(origins[0]?.place).toBe("Example Town");
  });

  it("reads optional origin branches and falls back to a single branch", () => {
    expect(originBranchIds({})).toEqual([]);
    expect(originBranchIds({ branches: ["north", " south ", "north"] })).toEqual(["north", "south"]);
    expect(originBranchIds({ branch: "south" })).toEqual(["south"]);
    expect(originBranchIds({ branches: [], branch: "south" })).toEqual(["south"]);
    expect(originBranchIds({ branches: ["north"], branch: "south" })).toEqual(["north"]);
  });
});
