import { describe, expect, it } from "vitest";
import { dateKey, sortEvents, timelinePhotoFile, timelineThumbPath } from "../src/timeline";

describe("timeline dates", () => {
  it("orders a full date ahead of a later month in the same year", () => {
    const sorted = sortEvents([
      { year: 1917, when: "May 12, 1917", branch: "north", kind: "Death", text: "later", people: [] },
      { year: 1917, when: "1917", branch: "north", kind: "Birth", text: "year only", people: [] },
      { year: 1917, when: "Apr 21, 1917", branch: "north", kind: "Birth", text: "earlier", people: [] },
    ]);
    expect(sorted.map((event) => event.text)).toEqual(["year only", "earlier", "later"]);
  });

  it("reads month-only and ranged dates", () => {
    expect(dateKey("Sep 1944", 1944)).toEqual({ year: 1944, month: 9, day: 0 });
    expect(dateKey("Apr 1950", 1950)).toEqual({ year: 1950, month: 4, day: 0 });
    expect(dateKey("1864/65", 1864)).toEqual({ year: 1864, month: 0, day: 0 });
    expect(dateKey("1942–43", 1942)).toEqual({ year: 1942, month: 0, day: 0 });
  });

  it("uses an event photo, then the first pictured person", () => {
    const people = [
      { id: "home", photo: { file: "photos/example-home.jpg" } },
      { id: "parentA" },
    ];
    expect(timelinePhotoFile({ people: ["parentA", "home"] }, people)).toBe("photos/example-home.jpg");
    expect(timelinePhotoFile({ photo: "photos/example-event.jpg", people: ["home"] }, people)).toBe("photos/example-event.jpg");
    expect(timelinePhotoFile({ people: ["parentA"] }, people)).toBeUndefined();
    expect(timelineThumbPath("photos/example-home.jpg")).toBe("photos/thumbs/example-home.jpg");
  });
});
